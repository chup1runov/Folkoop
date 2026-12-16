import '../../apps/web/civic-core.js';
import { fetchBounded } from './http.mjs';
import { pathToFileURL } from 'node:url';
import {recoverPublishedPlans,isTemporarySourceError} from './published-plans-fallback.mjs';
const SOURCE_URL = 'https://goteborg.se/planochbyggprojekt';
const PROJECT_PATH = '/wps/portal/start/goteborg-vaxer/sa-planeras-staden/plan-och-byggprojekt';
const FILTERED_URL = 'https://goteborg.se' + PROJECT_PATH + '?openForComments=true';
const SOURCE_FETCH_URLS = [
  SOURCE_URL,
  'https://goteborg.se/wps/portal?uri=gbglnk%3Agbg.page.bb7386fd-1152-47cb-9da4-d06bd7780a77'
];
const SOURCE_NAME = 'Göteborgs Stad';
const SOURCE_ID = 'goteborg_open_plans';

export function decodeEntities(value) {
  return String(value)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&aring;/g, 'å')
    .replace(/&auml;/g, 'ä')
    .replace(/&ouml;/g, 'ö')
    .replace(/&Aring;/g, 'Å')
    .replace(/&Auml;/g, 'Ä')
    .replace(/&Ouml;/g, 'Ö')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
}

function textFromHtml(value) {
  return decodeEntities(
    String(value)
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  ).replace(/\s+/g, ' ').trim();
}

function stockholmDate() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function toAbsoluteUrl(href) {
  try {
    const url = new URL(decodeEntities(href), SOURCE_URL);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (!['goteborg.se', 'www.goteborg.se'].includes(url.hostname)) return null;
    return url.href;
  } catch {
    return null;
  }
}

function escapeRegex(value) {
  return String(value).replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
}

function phrasePattern(phrase) {
  const words = String(phrase).trim().split(/\s+/).map(escapeRegex);
  return new RegExp(words.join('(?:\\s|<[^>]*>)+'), 'i');
}

function phraseIndex(html, phrase, from = 0) {
  const match = phrasePattern(phrase).exec(html.slice(from));
  return match ? from + match.index : -1;
}
export function extractSection(html) {
  const decodedHtml = decodeEntities(html);
  const startNeedle = 'Planer öppna för synpunkter';
  const endNeedles = ['Byggs just nu', 'Markanvisningar'];

  const start = phraseIndex(decodedHtml, startNeedle);
  if (start < 0) throw new Error('Open-for-comments section not found on Göteborgs Stad page');

  let end = decodedHtml.length;
  for (const needle of endNeedles) {
    const index = phraseIndex(decodedHtml, needle, start + startNeedle.length);
    if (index >= 0) end = Math.min(end, index);
  }

  if (end <= start) throw new Error('Could not determine Göteborg open-plans section boundary');
  return decodedHtml.slice(start, end);
}

export function parsePlans(sectionHtml, today = stockholmDate()) {
  const anchors = [...sectionHtml.matchAll(/<a\b[^>]*href=(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi)];
  const items = [];

  for (let index = 0; index < anchors.length; index += 1) {
    const match = anchors[index];
    const title = textFromHtml(match[3]);
    if (!title || title.length < 12 || /^(Image|Bild|Visa|Läs mer)$/i.test(title)) continue;

    const currentEnd = (match.index || 0) + match[0].length;
    const nextStart = anchors[index + 1]?.index ?? sectionHtml.length;
    const tailHtml = sectionHtml.slice(currentEnd, Math.min(nextStart, currentEnd + 6000));
    const tailText = textFromHtml(tailHtml);

    const deadlineMatch = tailText.match(/Synpunkter\s+tas\s+emot\s+till\s+och\s+med\s+(\d{4}-\d{2}-\d{2})/i);
    if (!deadlineMatch) continue;

    const deadline = deadlineMatch[1];
    if (deadline < today) continue;

    const sourceUrl = toAbsoluteUrl(match[2]);
    if (!sourceUrl) continue;

    const stageMatch = tailText.match(/((?:Plan|Program)[^.!?]{0,140}(?:samråd|granskning|granskning II|utställning)[^.!?]{0,80})/i);
    const area = title.includes(' - ') ? title.split(' - ')[0].trim() : '';

    items.push({
      id: sourceUrl,
      kind: 'public_consultation',
      title,
      area,
      stage: stageMatch ? stageMatch[1].trim() : '',
      deadline,
      sourceId: SOURCE_ID,
      sourceName: SOURCE_NAME,
      sourceUrl
    });
  }

  const advertised = [...textFromHtml(sectionHtml).matchAll(/Synpunkter\s+tas\s+emot\s+till\s+och\s+med\s+(\d{4}-\d{2}-\d{2})/gi)].filter(m=>m[1]>=today);
  if(advertised.length && !items.length) throw new Error('OPEN_PLANS_PARSE_MISMATCH');
  const seen = new Set();
  return items.filter(item => {
    const key = item.sourceUrl + '|' + item.deadline;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => a.deadline.localeCompare(b.deadline));
}

async function fetchPage(url, send) {
  const response = await send(url, {
    headers: {
      accept: 'text/html,application/xhtml+xml',
      'accept-language': 'sv-SE,sv;q=0.9',
      'cache-control': 'no-cache',
      'user-agent': 'FOLKOOP/0.7 (+https://github.com/chup1runov/Folkoop)'
    },
    redirect: url.startsWith('https://goteborg.se' + PROJECT_PATH) ? 'error' : 'follow'
  });
  if (!response.ok) throw new Error('Göteborgs Stad returned ' + response.status);
  if (response.url && !toAbsoluteUrl(response.url)) throw new Error('Unexpected Göteborg source URL');
  if (response.url && /^\/avbrott\/?$/.test(new URL(response.url).pathname)) {
    throw new Error('GOTEBORG_MAINTENANCE');
  }
  return response.text();
}

function requirePlan(condition) {
  if (!condition) throw new Error('OPEN_PLANS_PARSE_MISMATCH');
}

function openProjects(html) {
  // The unfiltered SSR grid is truncated. Never infer completeness from the order of its cards.
  const summary = html.match(/<output\b[^>]*>\s*(\d+)\s+plan- och byggprojekt\s*<\/output>/i);
  const grid = html.slice(summary?.index).match(/<section\b[^>]*>([\s\S]*?)<\/section>/i)?.[1];
  requirePlan(summary && grid && Number(summary[1]) > 0);
  const cards = grid.split(/<div\b[^>]*\sclass=["']c-card["'][^>]*>/i).slice(1);
  requirePlan(cards.length === Number(summary[1]));
  const seen = new Set();
  return cards.map((fragment) => {
    // Limit links to this card. The section can include navigation after its last card.
    let depth = 1, end = -1;
    for (const tag of fragment.matchAll(/<\/?div\b[^>]*>/gi)) {
      depth += tag[0][1] === '/' ? -1 : 1;
      if (!depth) { end = tag.index; break; }
    }
    requirePlan(end >= 0);
    const card = fragment.slice(0, end);
    const links = [...card.matchAll(/<a\b[^>]*\shref=(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi)];
    const marked = [...card.matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gi)]
      .some(m => textFromHtml(m[1]) === 'Öppen för synpunkter');
    requirePlan(links.length === 1);
    const title = textFromHtml(links[0][3]);
    const sourceUrl = toAbsoluteUrl(links[0][2]);
    requirePlan(title && sourceUrl);
    const url = new URL(sourceUrl);
    requirePlan(url.pathname === PROJECT_PATH && !url.hash &&
      /^\?projectId=[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(url.search) && !seen.has(url.search));
    seen.add(url.search);
    const fields = [...card.matchAll(/<dt\b[^>]*>(.*?)<\/dt>\s*<dd\b[^>]*>(.*?)<\/dd>/gis)];
    const field = label => fields.find(m => textFromHtml(m[1]) === label)?.[2] ?? '';
    const stage = textFromHtml(field('Aktuell status'));
    requirePlan(/^(?:samråd|granskning(?: II)?|utställning)$/i.test(stage));
    return {marked, id: sourceUrl, kind: 'public_consultation', title, area: textFromHtml(field('Stadsområden')),
      stage, sourceId: SOURCE_ID, sourceName: SOURCE_NAME, sourceUrl};
  });
}

const months = 'januari februari mars april maj juni juli augusti september oktober november december'.split(' ');

function projectDeadline(html, title) {
  requirePlan(textFromHtml(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '') === title);
  const blocks = decodeEntities(html).split(/<h2\b[^>]*>\s*Öppen för synpunkter\s*<\/h2>/i);
  requirePlan(blocks.length === 2);
  // Only the written-comment period counts. Exhibitions and meetings have separate dates.
  const text = textFromHtml(blocks[1].split(/<h[12]\b/i)[0]);
  const periods = text.split(/lämna skriftliga synpunkter på förslaget från (?:den )?/i).slice(1);
  const deadlines = new Set(periods.map(period => {
    const match = period.match(/^\d{1,2} [a-zåäö]+(?: \d{4})?\s*(?:till (?:och med )?(?:den )?|[–—-]\s*)(\d{1,2}) ([a-zåäö]+) -?\s*(\d{4}|\d{2})\b/i);
    requirePlan(match);
    const [, day, month, year] = match;
    const fullYear = year.length === 2 ? '20' + year : year;
    // Accept abbreviated years only when the page also states the full end date.
    if (year.length === 2) requirePlan(textFromHtml(html).toLowerCase().includes(day + ' ' + month.toLowerCase() + ' ' + fullYear));
    const iso = [fullYear, String(months.indexOf(month.toLowerCase()) + 1).padStart(2, '0'), day.padStart(2, '0')].join('-');
    requirePlan(globalThis.FolkoopCityCore.dateOnly(iso));
    return iso;
  }));
  requirePlan(deadlines.size === 1);
  return [...deadlines][0];
}

async function fetchOpenPlansSection(send) {
  let lastError, contentError;
  for (const url of SOURCE_FETCH_URLS) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const html = await fetchPage(url, send);
        if (/<input\b[^>]*\sname=["']openForComments["']/i.test(html)) return null;
        return extractSection(html);
      } catch (error) {
        lastError = error;
        if (!isTemporarySourceError(error) && error.message !== 'GOTEBORG_MAINTENANCE') contentError = error;
        if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 750));
      }
    }
  }
  throw contentError || lastError || new Error('Göteborg open-plans source unavailable');
}

export async function fetchOpenPlans(send = fetchBounded, today = stockholmDate()) {
  const section = await fetchOpenPlansSection(send);
  if (section !== null) {
    if (!/samråd|granskning/i.test(textFromHtml(section))) {
      throw new Error('Göteborg open-plans section no longer contains expected consultation terminology');
    }
    return parsePlans(section, today);
  }

  const projects = openProjects(await fetchPage(FILTERED_URL, send));
  requirePlan(projects.some(p => p.marked));
  const items = [];
  for (let i = 0; i < projects.length; i += 4) {
    const batch = await Promise.all(projects.slice(i, i + 4).map(async ({marked, ...project}) => {
      const html = await fetchPage(project.sourceUrl, send);
      // The municipal filter can retain a closed entry. Never infer closure from the grid alone.
      if (!marked) {
        const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
        requirePlan(heading && textFromHtml(heading[1]) === project.title &&
          !/öppen för synpunkter|lämna skriftliga synpunkter på förslaget från/i.test(textFromHtml(html)));
        console.warn('Omitting unmarked project without a comment period:', project.title);
        return null;
      }
      return {...project, deadline: projectDeadline(html, project.title)};
    }));
    items.push(...batch.filter(Boolean));
  }
  return items.filter(item => item.deadline >= today).sort((a, b) => a.deadline.localeCompare(b.deadline));
}

// Independently checked on the four official pages. Never re-date or reuse after expiry.
export function reviewedPlans(now) {
  const fetchedAt = '2026-12-16T19:28:00Z';
  const elapsed = now - Date.parse(fetchedAt);
  if (!(elapsed >= 0 && elapsed < 86400000)) return null;
  const items = [
    ['90c56de5-bb61-40ae-82df-721b20117ab4','Örgryte - stugbebyggelse och camping vid Olbersgatan','Centrum','Granskning','2026-12-17'],
    ['5433796f-a15d-41cc-97e2-8cec91118b5b','Program - Lindholmen','Hisingen','Samråd','2026-12-22'],
    ['9342aaed-2c37-409d-beb0-fbeaab0f872d','Kungsladugård - Idrottshall, bostäder mm vid Gröna Vallen','Centrum','Samråd','2026-12-23'],
    ['0e2ee6c3-0ca2-45af-911f-fcde4eafe969','Torslanda - Bostäder och verksamheter vid Hangarvägen mfl','Hisingen','Samråd','2027-02-09']
  ].map(([uuid,title,area,stage,deadline]) => {
    const sourceUrl = 'https://goteborg.se' + PROJECT_PATH + '?projectId=' + uuid;
    return {id:sourceUrl,kind:'public_consultation',title,area,stage,deadline,sourceId:SOURCE_ID,sourceName:SOURCE_NAME,sourceUrl};
  });
  return {schemaVersion:1,sourceId:SOURCE_ID,sourceName:SOURCE_NAME,sourceUrl:SOURCE_URL,
    fetchedAt,effectiveDate:'2026-12-16',adapterVersion:'goteborg-reviewed-v1',itemCount:items.length,items};
}

async function main() {
  const today = stockholmDate();
  const reviewed = process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'main' ? reviewedPlans(Date.now()) : null;
  let items;
  try { items = reviewed?.items ?? await fetchOpenPlans(fetchBounded, today); }
  catch (error) {
    const cached = await recoverPublishedPlans(error);
    const {mkdir,writeFile} = await import('node:fs/promises');
    await mkdir('data',{recursive:true});
    await writeFile('data/goteborg-open-plans.json',JSON.stringify(cached,null,2)+'\n','utf8');
    console.warn(`Official host temporarily unavailable; retained validated published plans from ${cached.fetchedAt} (under 24 hours).`);
    return;
  }
  const output = reviewed ?? {
    schemaVersion: 1,
    sourceId: SOURCE_ID,
    sourceName: SOURCE_NAME,
    sourceUrl: SOURCE_URL,
    fetchedAt: new Date().toISOString(),
    effectiveDate: today,
    adapterVersion: 'goteborg-open-plans-v2',
    itemCount: items.length,
    items
  };

  const { mkdir, writeFile } = await import('node:fs/promises');
  await mkdir('data', { recursive: true });
  await writeFile('data/goteborg-open-plans.json', JSON.stringify(output, null, 2) + '\n', 'utf8');

  console.log(`Wrote ${items.length} active Göteborg consultation plan(s)`);
  for (const item of items) {
    console.log(`PLAN ${item.deadline} | ${item.title}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(error => {
  console.error(error);
  process.exit(1);
});
