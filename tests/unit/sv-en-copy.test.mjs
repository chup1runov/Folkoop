import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read = file => readFileSync(file, 'utf8');
for (const [lang, status, kinds] of [
  ['en', 'To do', ['Request', 'Offer', 'Resource']],
  ['sv', 'Att göra', ['Behov', 'Erbjudande', 'Resurs']]
]) {
  test(lang + ' translates task status and exchange labels without changing user text', () => {
    const context = vm.createContext({document: {documentElement: {lang}}});
    for (const file of ['network-activity', 'network-exchange']) {
      vm.runInContext(read('apps/web/' + file + '.js'), context);
    }
    const user = {id: 'm'};
    const activity = context.FolkoopNetworkActivity.create({
      escape: String, getData: () => ({}), getCurrentUser: () => user,
      chatText: () => 'Mura', activityText: () => '·', cooperationText: key => ({todo: status})[key]
    });
    const label = 'todo · Мой текст';
    const event = {actor_id: user.id, event_type: 'task_updated', label};
    assert.ok(activity.activityLabel(event).endsWith(status + ' · Мой текст'));
    assert.equal(event.label, label);
    assert.ok(activity.activityLabel({...event, event_type: 'post'}).endsWith(label));
    const rows = ['need','offer','resource'].map(kind => ({
      id: kind, owner_id: user.id, status: 'open', kind, title: label
    }));
    const html = context.FolkoopExchange.render({rows, user});
    for (const kind of kinds) assert.ok(html.includes('<summary>' + kind + ' · ' + label + '</summary>'));
  });
}

test('Swedish pilot privacy link points to a marked translation of the same version', () => {
  const client = read('apps/web/network-client.js');
  const [,file] = client.match(/privacyUrlSv:'[^']+\/main\/(docs\/[^']+)'/);
  const sv = read(file);
  assert.ok(sv.includes(client.match(/privacyVersion:'([^']+)'/)[1]));
  assert.ok(sv.includes('PILOT_PRIVACY_NOTICE_DRAFT.md'));
  assert.ok(sv.includes('INTE KLART FÖR DISTRIBUTION'));
  const original = read('docs/PILOT_PRIVACY_NOTICE_DRAFT.md');
  for (const url of original.match(/https:\/\/\S+/g)) assert.ok(sv.includes(url), url);
});
