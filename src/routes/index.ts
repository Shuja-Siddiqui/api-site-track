import { Router } from 'express';
import accountsRoutes from './accounts';
import productsRoutes from './products';
import vendorsRoutes from './vendors';
import transactionsRoutes from './transactions';
import transactionProductJunctionsRoutes from './transaction-product-junctions';
import inventoryHistoryRoutes from './inventory-history';
import vendorProductsRoutes from './vendor-products';
import batchInventoryRoutes from './batch-inventory';

const router = Router();

// Mount all route modules
router.use('/accounts', accountsRoutes);
router.use('/products', productsRoutes);
router.use('/vendors', vendorsRoutes);
router.use('/transactions', transactionsRoutes);
router.use('/transaction-product-junctions', transactionProductJunctionsRoutes);
router.use('/inventory-history', inventoryHistoryRoutes);
router.use('/vendor-products', vendorProductsRoutes);
router.use('/batch-inventory', batchInventoryRoutes);

// Add more route modules here as they are created
// router.use('/clients', clientsRoutes);

export default router;

