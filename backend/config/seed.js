const { User } = require('../models');
const { hashPassword } = require('../utils/auth');

const seedAdmin = async () => {
  try {
    const adminEmail = 'admin@lms.com';
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });

    if (!existingAdmin) {
      console.log('No admin user found. Creating default admin...');
      const hashedPassword = await hashPassword('adminpassword');
      await User.create({
        first_name: 'System',
        last_name: 'Admin',
        username: 'admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        is_active: true
      });
      console.log('Default admin user created successfully.');
      console.log('Email: admin@lms.com / Password: adminpassword');
    } else {
      console.log('Admin user already exists.');
    }
  } catch (error) {
    console.error('Error seeding admin user:', error);
  }
};

module.exports = { seedAdmin };
