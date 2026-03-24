import { webTest, expect } from '../../fixture/web.fixture.js';
import { BasePage } from '../../pageobjects/BasePage.js';
import fs from 'fs';
import { waitForFormLoad, waitForPageLoad } from '../../utils/wait.util.js';
import { updateSpecificDataType } from '../../testdata/dataSetGenerator.js';

updateSpecificDataType('inventory', true);

// Load test data from testdata.json
const testData = JSON.parse(fs.readFileSync('testdata/testdata.json', 'utf8'));
const data = testData.Inventory.inventory1;
const lotData = testData.InventoryLotTransfer.lotData;
const transferData = testData.InventoryLotTransfer.transferData;
const fullTransferData = testData.InventoryLotTransfer.transferData.fullTransfer;
const excessTransferData = testData.InventoryLotTransfer.transferData.excessTransfer;
const halfTransferData = testData.InventoryLotTransfer.transferData.halfTransfer;



webTest.describe('Inventory Creation Tests', () => {
  webTest('User creates the Inventory and validates', { tag: ['@smoke', '@TC091'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;

    // Steps 4-9: Create inventory and validate
    await inventoryPage.createInventoryAndValidate(data);

    // Steps 10-13: Navigate and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);
  });

  webTest('User creates the Lot', { tag: ['@TC092','@smoke'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;
    updateSpecificDataType('inventory', true);

    // Step 4-5: Create a new inventory (reuse existing wrapper function)
    await inventoryPage.createInventoryAndValidate(data);

    // Step 6-8: Navigate to inventory list and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);

    // Step 9-17: Create lot and validate
    await inventoryPage.createLotAndValidate(lotData);

  });

  webTest('TC-9967 | Verify partial transfer is allowed in kg, g, and lbs.', { tag: ['@TC9967','@smoke'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;
    updateSpecificDataType('inventory', true);
  
    // Step 5: Create a new inventory (reuse existing wrapper function)
    await inventoryPage.createInventoryAndValidate(data);

    // Step 6-8: Navigate to inventory list and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);

    // Step 9-17: Create lot and validate
    await inventoryPage.createLotAndValidate(lotData);

    // Step 18: Get and store lot number
    const lotNumber = await inventoryPage.getLotNumber();
    console.log(`Retrieved lot number: ${lotNumber}`);

    // Step 19-30: Transfer kg - 50 (validate 50)
    await inventoryPage.performTransfer(
      lotNumber, 
      transferData.kgTransfer.unit,
      transferData.kgTransfer.quantity,
      transferData.kgTransfer.expectedQuantity
    );

    // Step 31-43: Transfer lb - 25 (validate 50)
    await inventoryPage.performTransfer(
      lotNumber,
      transferData.lbTransfer.unit,
      transferData.lbTransfer.quantity,
      transferData.lbTransfer.expectedQuantity
    );

    // Step 44-56: Transfer g - 15 (validate 15)
    await inventoryPage.performTransfer(
      lotNumber,
      transferData.gTransfer.unit,
      transferData.gTransfer.quantity,
      transferData.gTransfer.expectedQuantity
    );

    // Alternative: Use the comprehensive transfer method
    // await inventoryPage.performAllTransfers(lotNumber);
  });

  webTest('TC-9968 | Verify full transfer is allowed by clicking transfer all', { tag: ['@TC9968','@smoke'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;
    updateSpecificDataType('inventory', true);

    // Step 5: Create a new inventory (reuse existing wrapper function)
    await inventoryPage.createInventoryAndValidate(data);

    // Step 6-8: Navigate to inventory list and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);

    // Step 9-17: Create lot and validate
    await inventoryPage.createLotAndValidate(lotData);

    // Step 18: Get and store lot number and location
    const lotNumber = await inventoryPage.getLotNumber();
    const location = await inventoryPage.getLocation();
    console.log(`Retrieved lot number: ${lotNumber}`);
    console.log(`Retrieved location: ${location}`);

    // Step 19-30: Perform full transfer (100 kg) and validate location
    await inventoryPage.performFullTransfer(
      lotNumber, 
      fullTransferData.unit, 
      fullTransferData.quantity,
      fullTransferData.expectedQuantity,
      location
    );
  });

  webTest('TC-9969 | Verify owner can be changed before transfer', { tag: ['@TC9969','@smoke'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;
    updateSpecificDataType('inventory', true);

    // Step 5: Create a new inventory (reuse existing wrapper function)
    await inventoryPage.createInventoryAndValidate(data);

    // Step 6-8: Navigate to inventory list and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);

    // Step 9-17: Create lot and validate
    await inventoryPage.createLotAndValidate(lotData);

    // Step 18: Get and store lot number and location
    const lotNumber = await inventoryPage.getLotNumber();
    const location = await inventoryPage.getLocation();
    console.log(`Retrieved lot number: ${lotNumber}`);
    console.log(`Retrieved location: ${location}`);

    // Step 19-28: Perform transfer with owner selection (50 kg) and validate location
    await inventoryPage.performTransferWithOwner(
      lotNumber,
      fullTransferData.unit,
      halfTransferData.quantity,
      halfTransferData.expectedQuantity,
      location,
      2 // Select 2nd owner option (index 1)
    );
  });

  webTest('TC-9970 | Verify full transfer is allowed for on-hand quantity', { tag: ['@TC9970','@smoke'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;
    updateSpecificDataType('inventory', true);

    // Step 5: Create a new inventory (reuse existing wrapper function)
    await inventoryPage.createInventoryAndValidate(data);

    // Step 6-8: Navigate to inventory list and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);

    // Step 9-17: Create lot and validate
    await inventoryPage.createLotAndValidate(lotData);

    // Step 18: Get and store lot number and location
    const lotNumber = await inventoryPage.getLotNumber();
    const location = await inventoryPage.getLocation();
    console.log(`Retrieved lot number: ${lotNumber}`);
    console.log(`Retrieved location: ${location}`);

    // Step 19-28: Perform transfer with owner selection (100 kg) and validate location
    await inventoryPage.performTransferWithOwner(
      lotNumber,
      fullTransferData.unit,
      fullTransferData.quantity,
      fullTransferData.expectedQuantity,
      location,
      2 // Select 2nd owner option (index 1)
    );
  });

  webTest('TC-9971 | Verify transfer more than on-hand is not allowed', { tag: ['@TC9971','@smoke'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;
    updateSpecificDataType('inventory', true);

    // Step 5: Create a new inventory (reuse existing wrapper function)
    await inventoryPage.createInventoryAndValidate(data);

    // Step 6-8: Navigate to inventory list and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);

    // Step 9-17: Create lot and validate
    await inventoryPage.createLotAndValidate(lotData);

    // Step 18: Get and store lot number and location
    const lotNumber = await inventoryPage.getLotNumber();
    const location = await inventoryPage.getLocation();
    console.log(`Retrieved lot number: ${lotNumber}`);
    console.log(`Retrieved location: ${location}`);

    // Step 19-30: Attempt transfer with excess quantity (1000 kg) and validate error message
    await inventoryPage.performExcessTransfer(
      lotNumber,
      excessTransferData.unit,
      excessTransferData.quantity,
      excessTransferData.expectedError
    );
  });

  webTest('TC-9972 | Verify pack size and description can be added in transfer pop up', { tag: ['@TC9972','@smoke'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;
    updateSpecificDataType('inventory', true);

    // Step 5: Create a new inventory (reuse existing wrapper function)
    await inventoryPage.createInventoryAndValidate(data);

    // Step 6-8: Navigate to inventory list and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);

    // Step 9-17: Create lot and validate
    await inventoryPage.createLotAndValidate(lotData);

    // Step 18: Get and store lot number and location
    const lotNumber = await inventoryPage.getLotNumber();
    const location = await inventoryPage.getLocation();
    console.log(`Retrieved lot number: ${lotNumber}`);
    console.log(`Retrieved location: ${location}`);

    // Step 19-30: Perform transfer with pack size and description
    await inventoryPage.performTransferWithPackSizeAndDescription(
      lotNumber,
      location,
      '10', // pack size
      'kg', // unit
      '100', // quantity
      'this is description text to test' // description
    );
  });

  webTest('TC-9973 | Verify whether the history shows the transfer received', { tag: ['@TC9973','@smoke'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const inventoryPage = basePage.Inventory;
    const tasksESignaturePage = basePage.TasksESignature;
    updateSpecificDataType('inventory', true);

    // Step 5: Create a new inventory (reuse existing wrapper function)
    await inventoryPage.createInventoryAndValidate(data);

    // Step 6-8: Navigate to inventory list and search for created inventory
    await tasksESignaturePage.navigateAndSearchInventory(inventoryPage, data.name);

    // Step 9-17: Create lot and validate
    await inventoryPage.createLotAndValidate(lotData);

    // Step 18: Get and store lot number and location
    const lotNumber = await inventoryPage.getLotNumber();
    const location = await inventoryPage.getLocation();
    console.log(`Retrieved lot number: ${lotNumber}`);
    console.log(`Retrieved location: ${location}`);

    // Step 19-31: Perform transfer and validate history shows -50
    await inventoryPage.performTransferAndValidateHistory(
      lotNumber,
      'kg',
      '50'
    );
  });

});
