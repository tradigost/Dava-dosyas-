import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASE_SCENARIOS } from '../data/cases';
import { soundManager } from './audioEffects';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '../../public');

type AssetKind = 'mp3' | 'jpeg' | 'png';

function detectAssetKind(filePath: string): AssetKind | null {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.mp3') return 'mp3';
  if (ext === '.jpg' || ext === '.jpeg') return 'jpeg';
  if (ext === '.png') return 'png';
  return null;
}

function hasValidHeader(buf: Buffer, kind: AssetKind): boolean {
  if (kind === 'mp3') {
    const isId3v2 = buf.length >= 3 && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33;
    const isMpegFrame = buf.length >= 2 && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
    return isId3v2 || isMpegFrame;
  }
  if (kind === 'jpeg') {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (kind === 'png') {
    return (
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  return false;
}

function assertValidPublicAsset(url: string, contextLabel: string) {
  assert.ok(url.startsWith('/'), `${contextLabel}: expected local root-relative path, got "${url}"`);
  const relPath = url.replace(/^\/+/, '');
  const fullPath = path.resolve(PUBLIC_DIR, relPath);
  assert.ok(
    fullPath.startsWith(PUBLIC_DIR + path.sep),
    `${contextLabel}: asset path "${url}" escapes public/`
  );
  assert.ok(fs.existsSync(fullPath), `${contextLabel}: missing file at ${fullPath}`);

  const stat = fs.statSync(fullPath);
  assert.ok(stat.isFile(), `${contextLabel}: not a regular file at ${fullPath}`);
  assert.ok(stat.size > 0, `${contextLabel}: file is empty at ${fullPath}`);

  const kind = detectAssetKind(fullPath);
  assert.ok(kind !== null, `${contextLabel}: unsupported asset extension for "${url}"`);

  const buf = fs.readFileSync(fullPath);
  assert.ok(
    hasValidHeader(buf, kind),
    `${contextLabel}: invalid ${kind.toUpperCase()} header in ${url}`
  );
}

test('every narrationUrl and mediaUrl across CASE_SCENARIOS resolves to a valid public asset', () => {
  assert.ok(CASE_SCENARIOS.length > 0, 'CASE_SCENARIOS should not be empty');

  let checkedNarrationCount = 0;
  let checkedMediaCount = 0;

  for (const scenario of CASE_SCENARIOS) {
    for (const ev of scenario.evidence) {
      if (ev.narrationUrl !== undefined) {
        checkedNarrationCount += 1;
        assertValidPublicAsset(
          ev.narrationUrl,
          `${scenario.id} -> evidence ${ev.id} (narrationUrl)`
        );
      }
      if (ev.mediaUrl !== undefined) {
        checkedMediaCount += 1;
        assertValidPublicAsset(
          ev.mediaUrl,
          `${scenario.id} -> evidence ${ev.id} (mediaUrl)`
        );
      }
    }
  }

  assert.ok(checkedNarrationCount > 0, 'Expected at least one narrationUrl across CASE_SCENARIOS');
  assert.ok(checkedMediaCount > 0, 'Expected at least one mediaUrl across CASE_SCENARIOS');
});

test('every suspect photoUrl across CASE_SCENARIOS resolves to a valid public image', () => {
  let checkedPhotoCount = 0;

  for (const scenario of CASE_SCENARIOS) {
    for (const suspect of scenario.suspects) {
      if (suspect.photoUrl !== undefined) {
        checkedPhotoCount += 1;
        assertValidPublicAsset(
          suspect.photoUrl,
          `${scenario.id} -> suspect ${suspect.id} (photoUrl)`
        );
      }
    }
  }

  assert.ok(checkedPhotoCount > 0, 'Expected at least one suspect photoUrl across CASE_SCENARIOS');
});

test('soundManager safely handles missing window and suspended/rejected AudioContext.resume()', async () => {
  assert.doesNotThrow(() => {
    soundManager.playKeyClick();
    soundManager.playTerminalBeep();
    soundManager.playPinSound();
    soundManager.playSuccessSound();
    soundManager.playErrorSound();
    soundManager.playTick();
  });

  const prevWindow = (globalThis as { window?: unknown }).window;
  let resumeCalls = 0;
  let oscCreated = 0;
  let shouldResolveResume = false;
  const createdContexts: Array<{ state: string }> = [];

  class MockMobileAudioContext {
    state: string = 'interrupted';
    currentTime = 1.25;
    destination = {} as AudioDestinationNode;
    constructor() {
      createdContexts.push(this);
    }
    resume() {
      resumeCalls += 1;
      if (shouldResolveResume) {
        this.state = 'running';
        return Promise.resolve();
      }
      return Promise.reject(new Error('Autoplay blocked'));
    }
    createOscillator() {
      oscCreated += 1;
      return {
        type: 'sine',
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        start() {},
        stop() {},
      };
    }
    createGain() {
      return {
        gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
      };
    }
  }

  try {
    (globalThis as { window?: unknown }).window = {
      AudioContext: MockMobileAudioContext,
      addEventListener: () => {},
    };
    assert.doesNotThrow(() => {
      soundManager.playKeyClick();
      soundManager.playTick();
    });
    // Allow microtasks from rejected resume() promise to settle without unhandledRejection
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(resumeCalls, 2);
    assert.equal(oscCreated, 0);

    // Transition to 'suspended' and allow resume() to unlock to 'running'
    shouldResolveResume = true;
    createdContexts[0].state = 'suspended';
    soundManager.playSuccessSound();
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(resumeCalls, 3);
    assert.equal(oscCreated, 4);
  } finally {
    for (const ctx of createdContexts) {
      ctx.state = 'closed';
    }
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});
