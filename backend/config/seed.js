const { User } = require('../models');
const { hashPassword } = require('../utils/auth');

const seedAdmin = async () => {
  try {
    const adminEmail = 'fedihmaidi9@gmail.com';
    const parentEmail = 'fedi@gmail.com';
    const defaultPassword = await hashPassword('12345678');

    // 1. Seed Admin
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });
    if (!existingAdmin) {
      console.log('No admin user found. Creating admin fedi hmaidi...');
      await User.create({
        first_name: 'fedi',
        last_name: 'hmaidi',
        username: 'fedihmaidi',
        email: adminEmail,
        password: defaultPassword,
        role: 'admin',
        is_active: true
      });
      console.log('Admin user created successfully.');
    } else {
      console.log('Admin user exists. Overwriting password to 12345678...');
      existingAdmin.password = defaultPassword;
      existingAdmin.role = 'admin';
      existingAdmin.first_name = 'fedi';
      existingAdmin.last_name = 'hmaidi';
      existingAdmin.username = 'fedihmaidi';
      await existingAdmin.save();
    }

    // 2. Seed Parent
    const existingParent = await User.findOne({ where: { email: parentEmail } });
    if (!existingParent) {
      console.log('No parent user found. Creating parent fedi...');
      await User.create({
        first_name: 'fedi',
        last_name: 'parent',
        username: 'fediparent',
        email: parentEmail,
        password: defaultPassword,
        role: 'parent',
        is_active: true
      });
      console.log('Parent user created successfully.');
    } else {
      console.log('Parent user exists. Overwriting password to 12345678...');
      existingParent.password = defaultPassword;
      existingParent.role = 'parent';
      await existingParent.save();
    }
  } catch (error) {
    console.error('Error seeding users:', error);
  }
};

module.exports = { seedAdmin };
