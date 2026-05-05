const express = require('express');
const router = express.Router();

/**
 * @route    GET /api/usdc/SouvikApiTest
 * @desc     Reads the total supply of the USDC smart contract on Ethereum mainnet
 * @author   Souvik
 * @access   public
 * @param    {Request}  req  - Express request object. No params required.
 * @param    {Response} res  - Express response object.
 * @returns  {JSON}          { success: true, contract: string, totalSupply: string }
 * @throws   500 on RPC connection failure or contract call failure
 *
 * @example
 * // Example request
 * curl http://localhost:<port>/api/usdc/SouvikApiTest
 *
 * // Example response
 * {
 *   "success": true,
 *   "contract": "USDC (0xA0b8...eB48)",
 *   "totalSupply": "41000000000.123456"
 * }
 */
router.get('/SouvikApiTest', async (req, res) => {
    try {
        const { ethers } = require('ethers');

        const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
        const usdcAddress = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
        const abi = ['function totalSupply() view returns (uint256)'];
        const contract = new ethers.Contract(usdcAddress, abi, provider);

        const raw = await contract.totalSupply();
        const formatted = ethers.formatUnits(raw, 6);

        console.log(`[SouvikApiTest] USDC totalSupply: ${formatted}`);

        res.json({
            success: true,
            contract: 'USDC (0xA0b8...eB48)',
            totalSupply: formatted
        });
    } catch (err) {
        console.error('[SouvikApiTest] Error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
