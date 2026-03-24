// Optimized test data generator using faker library

const { faker } = require('@faker-js/faker');
const fs = require('fs');
const path = require('path');

// Data templates for static values
const STATIC_DATA = {
  project: {
    name: "Project_TEST",
    description: "Test project description",
    createdDate: new Date().toISOString()
  },
  task: {
    name: "Test Task",
    priority: "50",
    description: "Test task description",
    assignee: "test@example.com",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  parameterGroup: {
    name: "pg_test",
    description: "Test parameter group description",
    parameters: 5
  },
  user: {
    name: "Test User",
    email: "testuser@example.com",
    role: "Tester",
    department: "QA"
  },
  inventory: {
    name: "inventory0023",
    alias: "alias",
    description: "description",
    colorGroup: "colorGroup",
    invStringType1: "invStringType",
    invStringType4: "invStringType",
    invStringType7: "invStringType",
    string1: "string",
    string2: "str",
    numrule: "11",
    options_multi: "optionsmulti",
    mulSelect: "mulselect",
    mulSelectMinMax: "mulselectminmax",
    gsloGroup: "gslogroup",
    advCtfStrLot1: "advctfstrlot1"
  }
};

// Faker generators
const FAKER_GENERATORS = {
  project: () => ({
    name: `Project_${faker.string.alphanumeric(5).toUpperCase()}`,
    description: faker.lorem.sentence(),
    createdDate: faker.date.recent().toISOString()
  }),
  task: () => ({
    name: faker.lorem.words(3),
    priority: faker.number.int({ min: 1, max: 100 }).toString(),
    description: faker.lorem.paragraph(),
    assignee: faker.internet.email(),
    dueDate: faker.date.future().toISOString()
  }),
  parameterGroup: () => ({
    name: `pg_${faker.string.alphanumeric(3).toLowerCase()}`,
    description: faker.lorem.sentence(),
    parameters: faker.number.int({ min: 1, max: 10 })
  }),
  user: () => ({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    role: faker.person.jobType(),
    department: faker.commerce.department()
  }),
  inventory: () => ({
    name: `inventory_${faker.string.alphanumeric(5).toLowerCase()}`,
    alias: faker.lorem.word(),
    description: faker.lorem.sentence(),
    colorGroup: faker.lorem.word(),
    invStringType1: faker.lorem.word(),
    invStringType4: faker.lorem.word(),
    invStringType7: faker.lorem.word(),
    string1: faker.lorem.word(),
    string2: faker.lorem.words(2).replace(' ', ''),
    numrule: faker.number.int({ min: 1, max: 11 }).toString(),
    options_multi: faker.lorem.words(2).replace(' ', ''),
    mulSelect: faker.lorem.words(2).replace(' ', ''),
    mulSelectMinMax: faker.lorem.words(2).replace(' ', ''),
    gsloGroup: faker.lorem.words(2).replace(' ', ''),
    advCtfStrLot1: faker.lorem.words(2).replace(' ', '')
  })
};

// Generic data generator
function generateData(type, useFaker = true) {
  const data = useFaker ? FAKER_GENERATORS[type]() : STATIC_DATA[type];
  console.log(`${useFaker ? '🎲' : '📝'} Generated ${type} data with ${useFaker ? 'Faker' : 'static values'}`);
  return data;
}

// Specific data generators
function generateProjectData(useFaker = true) { return { projects: { project1: generateData('project', useFaker) } }; }
function generateTaskData(useFaker = true) { return { tasks: { task1: generateData('task', useFaker) } }; }
function generateParameterGroupsData(useFaker = true) { return { parameterGroups: { pg1: generateData('parameterGroup', useFaker) } }; }
function generateUserData(useFaker = true) { return { users: { user1: generateData('user', useFaker) } }; }
function generateInventoryData(useFaker = true) { return { Inventory: { inventory1: generateData('inventory', useFaker) } }; }

function generateAllTestData(useFaker = true) {
  console.log(`🎲 Generating all test data with Faker: ${useFaker}`);
  return { 
    ...generateTaskData(useFaker), 
    ...generateProjectData(useFaker), 
    ...generateParameterGroupsData(useFaker), 
    ...generateUserData(useFaker),
    ...generateInventoryData(useFaker)
  };
}

// Read existing data
function readExistingTestData() {
  try {
    const filePath = path.join(__dirname, 'testdata.json');
    return fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8')) : {};
  } catch (error) {
    console.error('Error reading existing test data:', error.message);
    return {};
  }
}

// Controlled functions with smart if-else
function generateProjectDataControlled(faker = false) {
  const existingData = readExistingTestData();
  if (!faker && existingData.projects) {
    console.log('📋 Returning existing project data from testdata.json');
    return { projects: existingData.projects };
  }
  console.log(`🎲 ${faker ? 'Generating new' : 'No existing data found, generating default'} project data`);
  return generateProjectData(faker);
}

function generateTaskDataControlled(faker = false) {
  const existingData = readExistingTestData();
  if (!faker && existingData.tasks) {
    console.log('📋 Returning existing task data from testdata.json');
    return { tasks: existingData.tasks };
  }
  console.log(`🎲 ${faker ? 'Generating new' : 'No existing data found, generating default'} task data`);
  return generateTaskData(faker);
}

function generateParameterGroupsDataControlled(faker = false) {
  const existingData = readExistingTestData();
  if (!faker && existingData.parameterGroups) {
    console.log('📋 Returning existing parameter groups data from testdata.json');
    return { parameterGroups: existingData.parameterGroups };
  }
  console.log(`🎲 ${faker ? 'Generating new' : 'No existing data found, generating default'} parameter groups data`);
  return generateParameterGroupsData(faker);
}

function generateUserDataControlled(faker = false) {
  const existingData = readExistingTestData();
  if (!faker && existingData.users) {
    console.log('📋 Returning existing user data from testdata.json');
    return { users: existingData.users };
  }
  console.log(`🎲 ${faker ? 'Generating new' : 'No existing data found, generating default'} user data`);
  return generateUserData(faker);
}

function generateInventoryDataControlled(faker = false) {
  const existingData = readExistingTestData();
  if (!faker && existingData.Inventory) {
    console.log('📋 Returning existing inventory data from testdata.json');
    return { Inventory: existingData.Inventory };
  }
  console.log(`🎲 ${faker ? 'Generating new' : 'No existing data found, generating default'} inventory data`);
  return generateInventoryData(faker);
}

function generateAllTestDataControlled(faker = false) {
  if (!faker) {
    const existingData = readExistingTestData();
    const result = {};
    const modules = ['projects', 'tasks', 'parameterGroups', 'users'];

    modules.forEach(module => {
      if (existingData[module]) result[module] = existingData[module];
    });

    if (Object.keys(result).length) {
      console.log('📋 Returning existing test data from testdata.json');
      return result;
    }
  }

  console.log(`🎲 ${faker ? 'Generating new' : 'No existing data found, generating default'} all test data`);
  return generateAllTestData(faker);
}

// Module mapping for smart retrieval
const MODULE_MAP = {
  project: 'projects', projects: 'projects',
  task: 'tasks', tasks: 'tasks',
  parametergroup: 'parameterGroups', parametergroups: 'parameterGroups',
  user: 'users', users: 'users',
  inventory: 'Inventory', inventories: 'Inventory',
  notebook: 'Notebooks', notebooks: 'Notebooks',
  worksheet: 'worksheetTestData', worksheettestdata: 'worksheetTestData',
  viewport: 'viewport'
};

function getExistingModuleData(moduleName) {
  const existingData = readExistingTestData();
  const dataKey = MODULE_MAP[moduleName.toLowerCase()];

  if (dataKey && existingData[dataKey]) {
    console.log(`📋 Returning existing ${moduleName} data from testdata.json`);
    return { [dataKey]: existingData[dataKey] };
  }

  console.log(`❌ No existing data found for module: ${moduleName}`);
  return null;
}

// Update function with optimized switch
function updateSpecificDataType(dataType, useFaker = true) {
  try {
    const existingData = readExistingTestData();
    const dataMap = {
      task: () => generateTaskData(useFaker), tasks: () => generateTaskData(useFaker),
      project: () => generateProjectData(useFaker), projects: () => generateProjectData(useFaker),
      parametergroup: () => generateParameterGroupsData(useFaker), parametergroups: () => generateParameterGroupsData(useFaker),
      user: () => generateUserData(useFaker), users: () => generateUserData(useFaker),
      inventory: () => generateInventoryData(useFaker), inventories: () => generateInventoryData(useFaker),
      all: () => generateAllTestData(useFaker)
    };

    const generator = dataMap[dataType.toLowerCase()];
    if (!generator) throw new Error(`Unknown data type: ${dataType}. Use 'task', 'project', 'user', 'inventory', or 'all'`);

    const newData = generator();
    const updatedData = { ...existingData, ...newData };

    fs.writeFileSync(path.join(__dirname, 'testdata.json'), JSON.stringify(updatedData, null, 2), 'utf8');
    console.log(`✅ ${dataType} data successfully generated and saved to testdata.json`);
    return updatedData;
  } catch (error) {
    console.error('❌ Error generating test data:', error.message);
    return null;
  }
}

// Legacy functions
function updateSpecificDataTypeControlled(dataType, faker = true) { return updateSpecificDataType(dataType, faker); }
function generateSpecificData(type, identifier) { return generateData(type, true); }

// Export all functions
module.exports = {
  generateTaskData, generateProjectData, generateParameterGroupsData, generateUserData, generateInventoryData, generateAllTestData,
  updateSpecificDataType, generateSpecificData,
  generateProjectDataControlled, generateTaskDataControlled, generateParameterGroupsDataControlled, generateUserDataControlled, generateInventoryDataControlled, generateAllTestDataControlled,
  updateSpecificDataTypeControlled, getExistingModuleData
};
