import assert from 'node:assert/strict';
import { test } from 'node:test';

import { classifyRemoteImageRequest } from '../remote-image.ts';

test('a remote image loaded by the browser is stubbed', () => {
  assert.equal(
    classifyRemoteImageRequest('https://rytass.com/logo.png', 'image'),
    'element',
  );
  // The resource type decides here, whatever the path looks like.
  assert.equal(
    classifyRemoteImageRequest('https://example.com/avatar?id=1', 'image'),
    'element',
  );
});

test('a remote image requested by fetch or XHR is stubbed', () => {
  for (const type of ['fetch', 'xhr']) {
    assert.equal(
      classifyRemoteImageRequest('https://rytass.com/logo.png', type),
      'script',
      type,
    );
  }
  assert.equal(
    classifyRemoteImageRequest('https://example.com/a/b.JPEG?v=2', 'fetch'),
    'script',
  );
});

test('a scripted request that is not for an image is left alone', () => {
  for (const url of [
    'https://example.com/api/users',
    'https://example.com/data.json',
    'https://example.com/png',
  ]) {
    assert.equal(classifyRemoteImageRequest(url, 'fetch'), null, url);
  }
});

test('other resource types are left alone', () => {
  for (const type of ['script', 'stylesheet', 'font', 'document']) {
    assert.equal(
      classifyRemoteImageRequest('https://example.com/logo.png', type),
      null,
      type,
    );
  }
});

test('what the Storybooks serve themselves is left alone', () => {
  for (const url of [
    'http://localhost:6006/logo.png',
    'http://127.0.0.1:6007/logo.png',
    'data:image/png;base64,AAAA',
    'blob:http://localhost:6006/1b2c',
    'not a url',
  ]) {
    for (const type of ['image', 'fetch']) {
      assert.equal(
        classifyRemoteImageRequest(url, type),
        null,
        `${type} ${url}`,
      );
    }
  }
});
