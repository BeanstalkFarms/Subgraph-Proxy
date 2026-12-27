const EvmProviders = require('../src/datasources/evm-providers');
const ChainState = require('../src/utils/state/chain');

describe('Chain head', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  test('Returns the block number and leaves no timer behind', async () => {
    EvmProviders.providerForChain = () => ({ getBlockNumber: async () => 123 });
    await expect(ChainState.getChainHead('arbitrum')).resolves.toEqual(123);
    expect(jest.getTimerCount()).toEqual(0);
  });

  test('Does not wait forever for the rpc', async () => {
    EvmProviders.providerForChain = () => ({ getBlockNumber: () => new Promise(() => {}) });
    const result = expect(ChainState.getChainHead('arbitrum')).rejects.toThrow('arbitrum rpc did not respond');
    await jest.advanceTimersByTimeAsync(10000);
    await result;
    expect(jest.getTimerCount()).toEqual(0);
  });
});
