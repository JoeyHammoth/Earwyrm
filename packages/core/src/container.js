import { CODECS } from './codecs.js';
import { MAX_FRAMES } from './song.js';

const MAGIC = Uint8Array.of(0x45, 0x57, 0x52, 0x4d);
const VERSION = 1;
const HEADER_SIZE = 16;
const MAX_PARAMETERS_SIZE = 255;
const MAX_PAYLOAD_SIZE = 1 << 21;
const CODEC_IDS = new Map([
  ['raw', 1],
  ['delta', 2],
  ['blocks', 3],
  ['lz', 4],
]);
const CODECS_BY_ID = new Map(CODECS.map((codec) => [CODEC_IDS.get(codec.name), codec]));

export function encodeContainer(candidate, frameCount) {
  if (!candidate || typeof candidate !== 'object') throw new TypeError('codec candidate must be an object');
  const codecId = CODEC_IDS.get(candidate?.codec);
  if (!codecId) throw new Error(`unsupported codec "${candidate?.codec}"`);
  if (!(candidate.bytes instanceof Uint8Array)) throw new TypeError('codec payload must be a Uint8Array');
  if (candidate.bytes.length > MAX_PAYLOAD_SIZE) throw new Error('codec payload too large');
  if (!Number.isInteger(frameCount) || frameCount < 1 || frameCount > MAX_FRAMES) {
    throw new Error('invalid frame count');
  }

  const options = candidate.options ?? {};
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('codec parameters must be an object');
  }
  const json = JSON.stringify(options);
  if (typeof json !== 'string' || json[0] !== '{') throw new TypeError('codec parameters must serialize to an object');
  const parameters = new TextEncoder().encode(json);
  if (parameters.length > MAX_PARAMETERS_SIZE) throw new Error('codec parameters too large');

  const bytes = new Uint8Array(HEADER_SIZE + parameters.length + candidate.bytes.length);
  bytes.set(MAGIC);
  const header = new DataView(bytes.buffer);
  header.setUint16(4, VERSION, true);
  bytes[6] = codecId;
  bytes[7] = parameters.length;
  header.setUint32(8, candidate.bytes.length, true);
  header.setUint32(12, frameCount, true);
  bytes.set(parameters, HEADER_SIZE);
  bytes.set(candidate.bytes, HEADER_SIZE + parameters.length);
  return bytes;
}

export function decodeContainer(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('container must be a Uint8Array');
  if (bytes.length < HEADER_SIZE) throw new Error('truncated container header');
  if (!MAGIC.every((value, index) => bytes[index] === value)) throw new Error('invalid container magic');

  const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const version = header.getUint16(4, true);
  if (version !== VERSION) throw new Error(`unsupported container version ${version}`);

  const codec = CODECS_BY_ID.get(bytes[6]);
  if (!codec) throw new Error(`unsupported codec id ${bytes[6]}`);

  const parametersSize = bytes[7];
  const payloadSize = header.getUint32(8, true);
  const frameCount = header.getUint32(12, true);
  if (parametersSize > MAX_PARAMETERS_SIZE) throw new Error('codec parameters too large');
  if (payloadSize > MAX_PAYLOAD_SIZE) throw new Error('codec payload too large');
  if (frameCount < 1 || frameCount > MAX_FRAMES) throw new Error('invalid frame count');
  if (HEADER_SIZE + parametersSize + payloadSize !== bytes.length) {
    throw new Error('container length does not match header');
  }

  let options;
  try {
    const json = new TextDecoder('utf-8', { fatal: true })
      .decode(bytes.subarray(HEADER_SIZE, HEADER_SIZE + parametersSize));
    options = JSON.parse(json);
  } catch {
    throw new Error('invalid codec parameters');
  }
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    throw new Error('codec parameters must be an object');
  }

  const payload = bytes.subarray(HEADER_SIZE + parametersSize);
  const trace = codec.decode(payload, options);
  if (trace.length !== frameCount) throw new Error('decoded frame count does not match container');
  return { codec: codec.name, options, trace };
}
