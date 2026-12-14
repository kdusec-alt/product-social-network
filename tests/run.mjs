import {spawnSync} from 'node:child_process';
for(const [file,extra] of [['scripts-build.mjs',{}],['tests/backend.test.mjs',{}],['tests/backend.test.mjs',{TEST_D1_STORAGE:'1'}],['tests/storage.test.mjs',{}],['tests/runtime.test.mjs',{}],['tests/migration.test.mjs',{}],['tests/storage-edge.test.mjs',{}],['tests/trial.test.mjs',{}],['tests/trial-check-entry.test.cjs',{}],['tests/mrc-navigation.test.cjs',{}],['tests/mrc-card-navigation.test.cjs',{}],['tests/knowledge-ui.test.mjs',{}],['tests/knowledge-intelligence.test.cjs',{}],['tests/mail-reading.test.cjs',{}],['tests/mail-modal.test.cjs',{}],['tests/mail-theme-regression.test.cjs',{}],['tests/feed-controls.test.cjs',{}]]){
  const result=spawnSync(process.execPath,[file],{stdio:'inherit',env:{...process.env,...extra}});
  if(result.status!==0)process.exit(result.status||1);
}



