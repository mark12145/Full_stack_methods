// Advanced Price Data Management System
class PriceDataManager {
  constructor() {
    this.storageKey = 'methodsRoomPrices';
    this.backupKey = 'methodsRoomPricesBackup';
    this.version = '2.0';
    this.init();
  }

  init() {
    this.migrateOldData();
    this.setupPeriodicBackup();
  }

  // Migrate old localStorage data to new format
  migrateOldData() {
    try {
      const oldData = localStorage.getItem('roomPrices');
      if (oldData && !localStorage.getItem(this.storageKey)) {
        const parsedData = JSON.parse(oldData);
        this.saveData(parsedData);
        console.log('Migrated old price data to new format');
      }
    } catch (error) {
      console.error('Error migrating old data:', error);
    }
  }

  // Get all room prices
  getAllPrices() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        const parsed = JSON.parse(data);
        return parsed.prices || this.getDefaultPrices();
      }
      return this.getDefaultPrices();
    } catch (error) {
      console.error('Error getting prices:', error);
      return this.getDefaultPrices();
    }
  }

  // Get prices for specific room
  getRoomPrices(roomType) {
    const allPrices = this.getAllPrices();
    return allPrices[roomType] || this.getDefaultPrices()[roomType];
  }

  // Save all price data
  saveData(priceData) {
    try {
      const dataToSave = {
        prices: priceData,
        version: this.version,
        lastUpdated: new Date().toISOString(),
        timestamp: Date.now()
      };

      localStorage.setItem(this.storageKey, JSON.stringify(dataToSave));
      
      // Also save individual room data for quick access
      Object.keys(priceData).forEach(roomType => {
        const roomData = {
          ...priceData[roomType],
          lastUpdated: dataToSave.lastUpdated,
          timestamp: dataToSave.timestamp,
          roomType: roomType
        };
        localStorage.setItem(`${roomType}RoomPrices`, JSON.stringify(roomData));
      });

      return true;
    } catch (error) {
      console.error('Error saving price data:', error);
      return false;
    }
  }

  // Update specific room prices
  updateRoomPrices(roomType, prices) {
    const allPrices = this.getAllPrices();
    allPrices[roomType] = prices;
    return this.saveData(allPrices);
  }

  // Create backup
  createBackup() {
    try {
      const currentData = localStorage.getItem(this.storageKey);
      if (currentData) {
        const backupData = {
          data: JSON.parse(currentData),
          backupDate: new Date().toISOString(),
          version: this.version
        };
        localStorage.setItem(this.backupKey, JSON.stringify(backupData));
        return true;
      }
    } catch (error) {
      console.error('Error creating backup:', error);
    }
    return false;
  }

  // Restore from backup
  restoreFromBackup() {
    try {
      const backupData = localStorage.getItem(this.backupKey);
      if (backupData) {
        const parsed = JSON.parse(backupData);
        if (parsed.data && parsed.data.prices) {
          this.saveData(parsed.data.prices);
          return true;
        }
      }
    } catch (error) {
      console.error('Error restoring from backup:', error);
    }
    return false;
  }

  // Export data as JSON
  exportData() {
    const allData = {
      prices: this.getAllPrices(),
      exportDate: new Date().toISOString(),
      version: this.version
    };
    return JSON.stringify(allData, null, 2);
  }

  // Import data from JSON
  importData(jsonData) {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.prices) {
        return this.saveData(parsed.prices);
      }
    } catch (error) {
      console.error('Error importing data:', error);
    }
    return false;
  }

  // Get default prices structure
  getDefaultPrices() {
    return {
      training: {
        morning: { hourly: 100, daily: 800, monthly: 18000 },
        evening: { hourly: 120, daily: 900, monthly: 20000 }
      },
      private: {
        morning: { hourly: 80, daily: 600, monthly: 15000 },
        evening: { hourly: 100, daily: 750, monthly: 18000 }
      },
      meeting: {
        morning: { hourly: 150, daily: 1200, monthly: 25000 },
        evening: { hourly: 180, daily: 1400, monthly: 30000 }
      }
    };
  }

  // Setup periodic backup (every 30 minutes)
  setupPeriodicBackup() {
    setInterval(() => {
      this.createBackup();
    }, 30 * 60 * 1000); // 30 minutes
  }

  // Clear all data (with confirmation)
  clearAllData() {
    try {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.backupKey);
      
      // Clear individual room data
      ['training', 'private', 'meeting'].forEach(roomType => {
        localStorage.removeItem(`${roomType}RoomPrices`);
      });
      
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }

  // Get data statistics
  getDataStats() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        const parsed = JSON.parse(data);
        return {
          version: parsed.version || 'Unknown',
          lastUpdated: parsed.lastUpdated || 'Unknown',
          roomCount: Object.keys(parsed.prices || {}).length,
          dataSize: new Blob([data]).size + ' bytes'
        };
      }
    } catch (error) {
      console.error('Error getting data stats:', error);
    }
    return null;
  }
}

// Create global instance
window.PriceDataManager = new PriceDataManager();