import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { birthdayConfig } from './birthdayConfig';

const UPLOADED_PHOTOS = [
  '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.36_AM_78c3096d.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.39_AM__1__b33caf46.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.41_AM_decb996d.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.42_AM_ae850296.jpeg',
  '/assets/aistudio/WhatsApp_Image_2026-12-14_at_6.07.39_AM_512a418f.jpeg',
];

function collectUserFacingStrings(value: unknown, keyPath = ''): Array<{ path: string; text: string }> {
  if (typeof value === 'string') {
    // Skip internal asset file paths
    if (keyPath.endsWith('Url') || keyPath.endsWith('url') || keyPath.endsWith('Class')) {
      return [];
    }
    return [{ path: keyPath, text: value }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectUserFacingStrings(item, `${keyPath}[${idx}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) =>
      collectUserFacingStrings(v, keyPath ? `${keyPath}.${k}` : k)
    );
  }
  return [];
}

function resolveAssetPath(assetUrl: string): string {
  if (assetUrl.startsWith('/src/')) {
    return path.resolve(process.cwd(), assetUrl.slice(1));
  }
  return path.resolve(process.cwd(), 'public', assetUrl.replace(/^\//, ''));
}

test('birthdayConfig is personalized for Namuu with no leftover sister/Twinkle/Didi copy', () => {
  assert.equal(birthdayConfig.displayName, 'Namuu');
  assert.equal(birthdayConfig.sisterName, 'Namuu');

  const strings = collectUserFacingStrings(birthdayConfig);
  const forbidden = /\b(twinkle|didi|sister|brother)\b/i;

  for (const entry of strings) {
    assert.equal(
      forbidden.test(entry.text),
      false,
      `Found leftover text at ${entry.path}: "${entry.text}"`
    );
  }
});

test('all 5 uploaded memory photographs are configured and exist on disk', () => {
  assert.equal(birthdayConfig.memories.length, 5);
  const configuredUrls = birthdayConfig.memories.map((m) => m.photoUrl);

  for (const photo of UPLOADED_PHOTOS) {
    assert.ok(configuredUrls.includes(photo), `Missing uploaded photo in memories: ${photo}`);
    assert.ok(fs.existsSync(resolveAssetPath(photo)), `Photo file does not exist: ${photo}`);
  }
});

test('all other photo and media URLs in birthdayConfig resolve to existing files', () => {
  const urls = [
    birthdayConfig.scratchCard.photoUrl,
    birthdayConfig.universeCard.imageUrl,
    birthdayConfig.vrindavanFlight.sisterPhotoUrl,
    birthdayConfig.personalLetter.photoUrl,
    birthdayConfig.music.audioUrl,
  ].filter(Boolean);

  for (const url of urls) {
    assert.ok(fs.existsSync(resolveAssetPath(url)), `Missing referenced asset: ${url}`);
  }
});

test('wishes and compliments counts are intact', () => {
  assert.equal(birthdayConfig.wishes.length, 21);
  assert.equal(birthdayConfig.fiveCompliments.length, 5);
});

test('continuous full-site soundtrack is configured for I Think They Call This Love by Elliot James Reay', () => {
  assert.equal(birthdayConfig.music.title, 'I Think They Call This Love');
  assert.equal(birthdayConfig.music.artist, 'Elliot James Reay');
  assert.equal(birthdayConfig.music.fullSongUrl, '/assets/audio/i-think-they-call-this-love.mp3');
  assert.ok(fs.existsSync(resolveAssetPath(birthdayConfig.music.fullSongUrl)));
});

test('emotional long love letter includes rich paragraphs with emojis and heartMoments activities', () => {
  const fullLetter = birthdayConfig.personalLetter.paragraphs.join(' ');
  assert.ok(birthdayConfig.personalLetter.paragraphs.length >= 4);
  assert.ok(fullLetter.length >= 1000, 'Expected long heartfelt love letter');
  assert.ok(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(fullLetter), 'Expected emojis in love letter');
  assert.equal(birthdayConfig.heartMoments.savedChats.length, 3);
  const allChatText = birthdayConfig.heartMoments.savedChats
    .flatMap((c) => c.lines.map((l) => l.text))
    .join(' ');
  assert.ok(allChatText.includes('9:55'));
  assert.ok(allChatText.includes('4:30'));
  assert.ok(allChatText.includes('Jo mera h wo mera h'));
  assert.equal(birthdayConfig.heartMoments.openWhenNotes.length, 4);
  assert.equal(birthdayConfig.heartMoments.promises.length, 5);
});

test('chocolateBox includes all 8 handmade chocolate pun cards personalized for Namuu', () => {
  assert.equal(birthdayConfig.chocolateBox.cards.length, 8);
  const names = birthdayConfig.chocolateBox.cards.map((c) => c.chocolateName);
  for (const required of ['Choco Pie', 'Gems', 'Fuse', 'Pulse', 'Silk', 'KitKat', '5 Star', 'Kisses']) {
    assert.ok(names.includes(required), `Missing chocolate card: ${required}`);
  }
  assert.ok(birthdayConfig.chocolateBox.boxTag.includes('Namuu'));
});

test('personalLetter preserves the user heartfelt Hinglish message faithfully', () => {
  const fullLetter = birthdayConfig.personalLetter.paragraphs.join(' ');
  for (const phrase of [
    'chhod ke kabhi mat jaana',
    'bachpana',
    'behtar insaan',
    'jalan',
    'self respect',
    'misunderstandings',
    'BTW SORRY',
  ]) {
    assert.ok(fullLetter.includes(phrase), `Missing personal phrase: ${phrase}`);
  }
});
