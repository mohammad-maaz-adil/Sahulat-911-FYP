/**
 * Database Migration Script
 * Purpose: Update existing DISPATCHED incidents to ON_THE_WAY status
 * Also update IN_PROGRESS and ACTIVE_INCIDENTS to RESOLVED status
 * 
 * Run this script once after deploying the new schema
 * Usage: node migrate-incident-status.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sahulat911';

async function migrateIncidentStatuses() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const incidentsCollection = db.collection('incidents');

    // Update DISPATCHED to ON_THE_WAY
    console.log('\n📝 Updating DISPATCHED incidents to ON_THE_WAY...');
    const dispatchedResult = await incidentsCollection.updateMany(
      { status: 'DISPATCHED' },
      { $set: { status: 'ON_THE_WAY' } }
    );
    console.log(`✅ Updated ${dispatchedResult.modifiedCount} incidents from DISPATCHED to ON_THE_WAY`);

    // Update IN_PROGRESS to RESOLVED
    console.log('\n📝 Updating IN_PROGRESS incidents to RESOLVED...');
    const inProgressResult = await incidentsCollection.updateMany(
      { status: 'IN_PROGRESS' },
      { $set: { status: 'RESOLVED' } }
    );
    console.log(`✅ Updated ${inProgressResult.modifiedCount} incidents from IN_PROGRESS to RESOLVED`);

    // Update ACTIVE_INCIDENTS to RESOLVED
    console.log('\n📝 Updating ACTIVE_INCIDENTS incidents to RESOLVED...');
    const activeIncidentsResult = await incidentsCollection.updateMany(
      { status: 'ACTIVE_INCIDENTS' },
      { $set: { status: 'RESOLVED' } }
    );
    console.log(`✅ Updated ${activeIncidentsResult.modifiedCount} incidents from ACTIVE_INCIDENTS to RESOLVED`);

    // Verify the migration
    console.log('\n🔍 Verification:');
    const statusCounts = await incidentsCollection.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]).toArray();

    console.log('Current status distribution:');
    statusCounts.forEach(({ _id, count }) => {
      console.log(`  - ${_id}: ${count}`);
    });

    // Check for any legacy statuses
    const legacyStatuses = await incidentsCollection.find({
      status: { $in: ['DISPATCHED', 'IN_PROGRESS', 'ACTIVE_INCIDENTS'] }
    }).toArray();

    if (legacyStatuses.length > 0) {
      console.log(`\n⚠️  Warning: Found ${legacyStatuses.length} incidents with legacy status values`);
      console.log('Legacy incidents:', legacyStatuses.map(i => ({ id: i.id, status: i.status })));
    } else {
      console.log('\n✅ No legacy status values found. Migration complete!');
    }

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run migration
migrateIncidentStatuses();
