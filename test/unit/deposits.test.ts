import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import nock from 'nock';
import { Skinshark } from '../../src/index.js';

const BASE = 'https://api.skinshark.gg';
const API_KEY = 'sk_test_dep';

beforeEach(() => {
  if (!nock.isActive()) nock.activate();
  nock.disableNetConnect();
});
afterEach(() => {
  nock.cleanAll();
  nock.enableNetConnect();
});

describe('deposits.crypto — address', () => {
  const SUB = '0190a0b1-0000-7000-8000-000000000001';
  const evm = { family: 'evm', chains: ['ethereum'], address: '0xabc', tokens: ['USDT', 'USDC'] };
  const addressResponse = {
    address: evm.address,
    chains: evm.chains,
    tokens: evm.tokens,
    addresses: [
      evm,
      {
        family: 'solana',
        chains: ['solana'],
        address: 'SoLWallet111',
        tokens: ['USDC'],
        tokenAccounts: { USDC: 'SoLAta111' },
      },
    ],
  };

  it('asks for the Solana coin as a query and returns every family', async () => {
    nock(BASE, { reqheaders: { 'on-behalf-of': SUB } })
      .get('/user/wallet/deposit/crypto/address')
      .query({ token: 'USDC' })
      .reply(200, { requestId: 'req-a1', success: true, data: addressResponse });

    const sdk = new Skinshark({ apiKey: API_KEY });
    const res = await sdk.deposits.crypto.address({ token: 'USDC' }, { onBehalfOf: SUB });
    expect(res.addresses.map((a) => a.family)).toEqual(['evm', 'solana']);
    expect(res.addresses[1]?.tokenAccounts?.USDC).toBe('SoLAta111');
  });

  it('still reads request options passed as the only argument', async () => {
    nock(BASE, { reqheaders: { 'on-behalf-of': SUB } })
      .get('/user/wallet/deposit/crypto/address')
      .query((q) => Object.keys(q).length === 0)
      .reply(200, { requestId: 'req-a2', success: true, data: addressResponse });

    const sdk = new Skinshark({ apiKey: API_KEY });
    const res = await sdk.deposits.crypto.address({ onBehalfOf: SUB });
    expect(res.address).toBe('0xabc');
  });
});
