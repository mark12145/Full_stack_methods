// Room Price Updater - Include this in room pages to get updated prices
class RoomPriceUpdater {
  constructor(roomType) {
    this.roomType = roomType;
    this.lastUpdateTimestamp = 0;
    this.init();
  }

  init() {
    this.updatePricesOnPage();
    
    // Listen for storage changes (when admin updates prices)
    window.addEventListener('storage', (e) => {
      if (e.key === `${this.roomType}RoomPrices` || e.key === 'roomPrices') {
        this.updatePricesOnPage();
      }
    });
    
    // Listen for custom price update events
    window.addEventListener('priceUpdate', (e) => {
      if (e.detail.roomType === this.roomType) {
        this.updatePricesFromEvent(e.detail);
      }
    });
    
    // Periodic check for updates (fallback)
    setInterval(() => {
      this.checkForUpdates();
    }, 5000);
  }
  
  checkForUpdates() {
    try {
      const roomPriceData = localStorage.getItem(`${this.roomType}RoomPrices`);
      if (roomPriceData) {
        const data = JSON.parse(roomPriceData);
        if (data.timestamp && data.timestamp > this.lastUpdateTimestamp) {
          this.updatePricesOnPage();
          this.lastUpdateTimestamp = data.timestamp;
        }
      }
    } catch (error) {
      console.error('Error checking for price updates:', error);
    }
  }
  
  updatePricesFromEvent(eventData) {
    try {
      const prices = eventData.prices;
      if (prices) {
        this.updateMorningPrices(prices.morning);
        this.updateEveningPrices(prices.evening);
        this.updateMainPrice(prices.morning.hourly);
        this.lastUpdateTimestamp = eventData.timestamp;
        
        // Show update notification
        this.showUpdateNotification();
      }
    } catch (error) {
      console.error('Error updating prices from event:', error);
    }
  }
  }

  updatePricesOnPage() {
    try {
      // Get updated prices from localStorage
      const roomPriceData = localStorage.getItem(`${this.roomType}RoomPrices`);
      const generalPriceData = localStorage.getItem('roomPrices');
      
      let prices = null;
      
      if (roomPriceData) {
        const data = JSON.parse(roomPriceData);
        prices = {
          morning: data.morning,
          evening: data.evening
        };
        this.lastUpdateTimestamp = data.timestamp || 0;
      } else if (generalPriceData) {
        const allPrices = JSON.parse(generalPriceData);
        prices = allPrices[this.roomType];
      }

      if (prices) {
        this.updateMorningPrices(prices.morning);
        this.updateEveningPrices(prices.evening);
        this.updateMainPrice(prices.morning.hourly); // Update main display price
        
        console.log(`Prices updated for ${this.roomType} room`);
      }
    } catch (error) {
      console.error('Error updating room prices:', error);
    }
  }

  updateMorningPrices(morningPrices) {
    if (morningPrices) {
      // Update morning rates display
      const morningContent = document.getElementById('morning');
      if (morningContent) {
        const ratesDiv = morningContent.querySelector('.rates');
        if (ratesDiv) {
          ratesDiv.innerHTML = `
            <div>Hourly: EGP ${this.formatPrice(morningPrices.hourly)}</div>
            <div>Daily: EGP ${this.formatPrice(morningPrices.daily)}</div>
            <div>Monthly: EGP ${this.formatPrice(morningPrices.monthly)}</div>
          `;
        }
      }
    }
  }

  updateEveningPrices(eveningPrices) {
    if (eveningPrices) {
      // Update evening rates display
      const eveningContent = document.getElementById('evening');
      if (eveningContent) {
        const ratesDiv = eveningContent.querySelector('.rates');
        if (ratesDiv) {
          ratesDiv.innerHTML = `
            <div>Hourly: EGP ${this.formatPrice(eveningPrices.hourly)}</div>
            <div>Daily: EGP ${this.formatPrice(eveningPrices.daily)}</div>
            <div>Monthly: EGP ${this.formatPrice(eveningPrices.monthly)}</div>
          `;
        }
      }
    }
  }

  updateMainPrice(hourlyPrice) {
    if (hourlyPrice) {
      // Update the main price display
      const priceElement = document.querySelector('.price');
      if (priceElement) {
        priceElement.textContent = `EGP ${this.formatPrice(hourlyPrice)} / hour`;
      }
    }
  }
  
  formatPrice(price) {
    // Format price with commas for thousands
    return new Intl.NumberFormat('en-US').format(price);
  }
  
  showUpdateNotification() {
    // Create a temporary notification
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #28a745;
      color: white;
      padding: 10px 20px;
      border-radius: 5px;
      z-index: 1000;
      font-weight: bold;
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    `;
    notification.textContent = 'Prices updated!';
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }
}

// Enhanced initialization with better room type detection
document.addEventListener('DOMContentLoaded', () => {
  let roomType = null;
  
  // Multiple ways to detect room type
  const currentPage = window.location.pathname.toLowerCase();
  const pageTitle = document.title.toLowerCase();
  const h1Text = document.querySelector('h1')?.textContent.toLowerCase() || '';
  
  // Check URL patterns
  if (currentPage.includes('room_one') || currentPage.includes('amoun')) {
    roomType = 'training';
  } else if (currentPage.includes('room_two') || currentPage.includes('horus')) {
    roomType = 'private';
  } else if (currentPage.includes('room_three') || currentPage.includes('isis')) {
    roomType = 'meeting';
  }
  
  // Check page content if URL detection failed
  if (!roomType) {
    if (h1Text.includes('amoun') || h1Text.includes('training')) {
      roomType = 'training';
    } else if (h1Text.includes('horus') || h1Text.includes('private')) {
      roomType = 'private';
    } else if (h1Text.includes('isis') || h1Text.includes('meeting')) {
      roomType = 'meeting';
    }
  }
  
  if (roomType) {
    console.log(`Initializing price updater for ${roomType} room`);
    new RoomPriceUpdater(roomType);
  } else {
    console.warn('Could not detect room type for price updates');
  }
});

// Export for manual initialization if needed
window.RoomPriceUpdater = RoomPriceUpdater;
}

// Auto-initialize based on page
document.addEventListener('DOMContentLoaded', () => {
  // Detect room type from page URL or content
  const currentPage = window.location.pathname;
  let roomType = null;

  if (currentPage.includes('room_one') || document.querySelector('h1')?.textContent.includes('Training Hall')) {
    roomType = 'training';
  } else if (currentPage.includes('room_two') || document.querySelector('h1')?.textContent.includes('Private')) {
    roomType = 'private';
  } else if (currentPage.includes('room_three') || document.querySelector('h1')?.textContent.includes('Meeting')) {
    roomType = 'meeting';
  }

  if (roomType) {
    new RoomPriceUpdater(roomType);
  }
});