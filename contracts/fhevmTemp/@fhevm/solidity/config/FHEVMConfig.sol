// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE} from "@fhevm/solidity/lib/FHE.sol";
import {FHEVMConfigStruct} from "@fhevm/solidity/lib/Impl.sol";

/**
 * @title   FHEVMConfig.
 * @notice  This library returns the FHEVM config for different networks
 *          with the contract addresses for
 *          (1) ACL, (2) FHEVMExecutor, (3) KMSVerifier, (4) InputVerifier
 *          which are deployed & maintained by Zama.
 */
library FHEVMConfig {
    function getSepoliaConfig() internal pure returns (FHEVMConfigStruct memory) {
        return
            FHEVMConfigStruct({
                ACLAddress: 0x50157CFfD6bBFA2DECe204a89ec419c23ef5755D,
                FHEVMExecutorAddress: 0xCD3ab3bd6bcc0c0bf3E27912a92043e817B1cf69,
                KMSVerifierAddress: 0x9D6891A6240D6130c54ae243d8005063D05fE14b,
                InputVerifierAddress: 0x901F8942346f7AB3a01F6D7613119Bca447Bb030
            });
    }

    function getEthereumConfig() internal pure returns (FHEVMConfigStruct memory) {
        /// TODO
    }
}

/**
 * @title   SepoliaFHEVMConfig.
 * @dev     This contract can be inherited by a contract wishing to use the FHEVM contracts provided by Zama
 *          on the Sepolia network (chainId = 11155111).
 *          Other providers may offer similar contracts deployed at different addresses.
 *          If you wish to use them, you should rely on the instructions from these providers.
 */
contract SepoliaFHEVMConfig {
    constructor() {
        FHE.setCoprocessor(FHEVMConfig.getSepoliaConfig());
    }
}

/**
 * @title   EthereumFHEVMConfig.
 * @dev     This contract can be inherited by a contract wishing to use the FHEVM contracts provided by Zama
 *          on the Ethereum (mainnet) network (chainId = 1).
 *          Other providers may offer similar contracts deployed at different addresses.
 *          If you wish to use them, you should rely on the instructions from these providers.
 */
contract EthereumFHEVMConfig {
    constructor() {
        FHE.setCoprocessor(FHEVMConfig.getEthereumConfig());
    }
}
