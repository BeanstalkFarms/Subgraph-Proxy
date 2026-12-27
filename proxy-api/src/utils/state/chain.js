const EvmProviders = require('../../datasources/evm-providers');

const BLOCK_REFRESH_FREQUENCY = 1000;
const RPC_TIMEOUT_MS = 10000;

const BLOCK_FREQUENCY = {
  ethereum: 12000,
  arbitrum: 250,
  base: 2000
};

class ChainState {
  // Latest block available on the chain
  static chainHeads = {};
  // Last time requesting the chain head for each block
  static lastChainHeadTime = {};

  static async getChainHead(chain) {
    if (!this.lastChainHeadTime[chain] || new Date() - this.lastChainHeadTime[chain] > BLOCK_REFRESH_FREQUENCY) {
      this.chainHeads[chain] = await this._fetchChainHead(chain);
    }
    return this.chainHeads[chain];
  }

  // Without this limit, the provider keeps waiting for an rpc which is unavailable
  static async _fetchChainHead(chain) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`The ${chain} rpc did not respond in time.`)), RPC_TIMEOUT_MS);
    });
    try {
      return await Promise.race([EvmProviders.providerForChain(chain).getBlockNumber(), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  static blocksPerInterval(chain, interval) {
    return Math.floor(interval / BLOCK_FREQUENCY[chain]);
  }
}

module.exports = ChainState;
