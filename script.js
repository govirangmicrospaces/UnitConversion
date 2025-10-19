/**
 * Universal Unit Converter
 * A comprehensive unit conversion application with dashboard layout and dark theme support
 */

/**
 * Theme Management System
 * Handles light/dark theme switching with persistence
 */
class ThemeManager {
  constructor() {
    this.currentTheme = 'auto';
    this.init();
  }

  /**
   * Initialize theme management
   */
  init() {
    this.loadStoredTheme();
    this.bindThemeToggle();
    this.setupSystemThemeListener();
    this.applyTheme();
  }

  /**
   * Load theme preference from localStorage
   */
  loadStoredTheme() {
    const stored = localStorage.getItem('unit-converter-theme');
    if (stored && ['light', 'dark', 'auto'].includes(stored)) {
      this.currentTheme = stored;
    } else {
      // Default to auto (system preference)
      this.currentTheme = 'auto';
    }
  }

  /**
   * Save theme preference to localStorage
   */
  saveTheme() {
    localStorage.setItem('unit-converter-theme', this.currentTheme);
  }

  /**
   * Get effective theme (resolves 'auto' to actual theme)
   */
  getEffectiveTheme() {
    if (this.currentTheme === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return this.currentTheme;
  }

  /**
   * Apply theme to document
   */
  applyTheme() {
    const effectiveTheme = this.getEffectiveTheme();
    
    // Remove existing theme attributes
    document.documentElement.removeAttribute('data-theme');
    
    // Apply new theme
    if (effectiveTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }

    // Update theme toggle button accessibility
    this.updateThemeToggleAccessibility();
    
    // Announce theme change to screen readers
    this.announceThemeChange(effectiveTheme);
  }

  /**
   * Toggle between light and dark themes
   */
  toggleTheme() {
    const performanceStart = performance.now();
    
    const currentEffective = this.getEffectiveTheme();
    
    // Cycle through: auto -> light -> dark -> auto
    switch (this.currentTheme) {
      case 'auto':
        this.currentTheme = currentEffective === 'dark' ? 'light' : 'dark';
        break;
      case 'light':
        this.currentTheme = 'dark';
        break;
      case 'dark':
        this.currentTheme = 'auto';
        break;
    }
    
    this.saveTheme();
    this.applyTheme();
    
    // Performance monitoring
    const duration = performance.now() - performanceStart;
    if (duration > 100) {
      console.warn(`Performance: Theme toggle took ${duration.toFixed(2)}ms (budget: 100ms)`);
    }
  }

  /**
   * Bind theme toggle button events
   */
  bindThemeToggle() {
    const toggleButton = document.getElementById('themeToggle');
    if (toggleButton) {
      toggleButton.addEventListener('click', () => this.toggleTheme());
      
      // Keyboard support
      toggleButton.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleTheme();
        }
      });
    }
  }

  /**
   * Listen for system theme changes
   */
  setupSystemThemeListener() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    mediaQuery.addEventListener('change', () => {
      if (this.currentTheme === 'auto') {
        this.applyTheme();
      }
    });
  }

  /**
   * Update theme toggle button accessibility
   */
  updateThemeToggleAccessibility() {
    const toggleButton = document.getElementById('themeToggle');
    if (!toggleButton) return;

    const effectiveTheme = this.getEffectiveTheme();
    const nextAction = effectiveTheme === 'dark' ? 'light' : 'dark';
    
    toggleButton.setAttribute('aria-label', `Switch to ${nextAction} theme`);
    toggleButton.setAttribute('title', `Current: ${effectiveTheme} theme. Click to switch.`);
  }

  /**
   * Announce theme changes to screen readers
   */
  announceThemeChange(theme) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.position = 'absolute';
    announcement.style.left = '-10000px';
    announcement.style.width = '1px';
    announcement.style.height = '1px';
    announcement.style.overflow = 'hidden';
    
    document.body.appendChild(announcement);
    announcement.textContent = `Switched to ${theme} theme`;
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  /**
   * Get current theme for external use
   */
  getCurrentTheme() {
    return {
      setting: this.currentTheme,
      effective: this.getEffectiveTheme()
    };
  }
}

class UnitConverter {
  constructor() {
    this.converters = this.initializeConverters();
    this.currentConverter = null;
    this.activeCategory = 'all';
    this.performanceStart = null;
    this.themeManager = new ThemeManager(); // Add theme manager
    
    this.init();
  }

  /**
   * Initialize the application
   */
  init() {
    this.renderConverterCards();
    this.bindEvents();
    this.setupAccessibility();
    
    // Performance monitoring
    this.measurePerformance('App initialization complete');
  }

  /**
   * Initialize all converter configurations
   */
  initializeConverters() {
    return {
      // Physical Measurements
      length: {
        name: 'Length',
        description: 'Convert between metric and imperial length units',
        category: 'measurement',
        icon: 'ruler',
        examples: ['m', 'ft', 'in', 'km'],
        units: {
          // Metric
          'mm': { name: 'Millimeters', factor: 0.001 },
          'cm': { name: 'Centimeters', factor: 0.01 },
          'm': { name: 'Meters', factor: 1 },
          'km': { name: 'Kilometers', factor: 1000 },
          // Imperial
          'in': { name: 'Inches', factor: 0.0254 },
          'ft': { name: 'Feet', factor: 0.3048 },
          'yd': { name: 'Yards', factor: 0.9144 },
          'mi': { name: 'Miles', factor: 1609.344 },
          // Other
          'nmi': { name: 'Nautical Miles', factor: 1852 }
        }
      },
      
      weight: {
        name: 'Weight & Mass',
        description: 'Convert between different weight and mass units',
        category: 'measurement',
        icon: 'weight',
        examples: ['kg', 'lb', 'oz', 'g'],
        units: {
          // Metric
          'mg': { name: 'Milligrams', factor: 0.000001 },
          'g': { name: 'Grams', factor: 0.001 },
          'kg': { name: 'Kilograms', factor: 1 },
          't': { name: 'Metric Tons', factor: 1000 },
          // Imperial
          'oz': { name: 'Ounces', factor: 0.0283495 },
          'lb': { name: 'Pounds', factor: 0.453592 },
          'st': { name: 'Stones', factor: 6.35029 },
          'ton': { name: 'Tons (US)', factor: 907.185 }
        }
      },

      area: {
        name: 'Area',
        description: 'Convert between area measurements',
        category: 'measurement',
        icon: 'square',
        examples: ['m²', 'ft²', 'ha', 'acre'],
        units: {
          'mm2': { name: 'Square Millimeters', factor: 0.000001 },
          'cm2': { name: 'Square Centimeters', factor: 0.0001 },
          'm2': { name: 'Square Meters', factor: 1 },
          'ha': { name: 'Hectares', factor: 10000 },
          'km2': { name: 'Square Kilometers', factor: 1000000 },
          'in2': { name: 'Square Inches', factor: 0.00064516 },
          'ft2': { name: 'Square Feet', factor: 0.092903 },
          'yd2': { name: 'Square Yards', factor: 0.836127 },
          'acre': { name: 'Acres', factor: 4046.86 },
          'mi2': { name: 'Square Miles', factor: 2589988.11 }
        }
      },

      volume: {
        name: 'Volume',
        description: 'Convert between volume and capacity units',
        category: 'measurement',
        icon: 'box',
        examples: ['L', 'gal', 'ml', 'cup'],
        units: {
          'ml': { name: 'Milliliters', factor: 0.001 },
          'l': { name: 'Liters', factor: 1 },
          'm3': { name: 'Cubic Meters', factor: 1000 },
          'tsp': { name: 'Teaspoons (US)', factor: 0.00492892 },
          'tbsp': { name: 'Tablespoons (US)', factor: 0.0147868 },
          'cup': { name: 'Cups (US)', factor: 0.236588 },
          'pt': { name: 'Pints (US)', factor: 0.473176 },
          'qt': { name: 'Quarts (US)', factor: 0.946353 },
          'gal': { name: 'Gallons (US)', factor: 3.78541 },
          'fl_oz': { name: 'Fluid Ounces (US)', factor: 0.0295735 }
        }
      },

      temperature: {
        name: 'Temperature',
        description: 'Convert between temperature scales',
        category: 'measurement',
        icon: 'thermometer',
        examples: ['°C', '°F', 'K'],
        units: {
          'c': { name: 'Celsius' },
          'f': { name: 'Fahrenheit' },
          'k': { name: 'Kelvin' },
          'r': { name: 'Rankine' }
        },
        customConversion: true
      },

      speed: {
        name: 'Speed',
        description: 'Convert between velocity and speed units',
        category: 'measurement',
        icon: 'zap',
        examples: ['m/s', 'km/h', 'mph'],
        units: {
          'mps': { name: 'Meters per Second', factor: 1 },
          'kph': { name: 'Kilometers per Hour', factor: 0.277778 },
          'mph': { name: 'Miles per Hour', factor: 0.44704 },
          'fps': { name: 'Feet per Second', factor: 0.3048 },
          'knot': { name: 'Knots', factor: 0.514444 }
        }
      },

      // Digital & Data
      dataStorage: {
        name: 'Data Storage',
        description: 'Convert between digital storage units',
        category: 'digital',
        icon: 'hard-drive',
        examples: ['MB', 'GB', 'TB', 'KB'],
        units: {
          'b': { name: 'Bytes', factor: 1 },
          'kb': { name: 'Kilobytes', factor: 1024 },
          'mb': { name: 'Megabytes', factor: 1048576 },
          'gb': { name: 'Gigabytes', factor: 1073741824 },
          'tb': { name: 'Terabytes', factor: 1099511627776 },
          'pb': { name: 'Petabytes', factor: 1125899906842624 }
        }
      },

      frequency: {
        name: 'Frequency',
        description: 'Convert between frequency units',
        category: 'digital',
        icon: 'radio',
        examples: ['Hz', 'kHz', 'MHz', 'GHz'],
        units: {
          'hz': { name: 'Hertz', factor: 1 },
          'khz': { name: 'Kilohertz', factor: 1000 },
          'mhz': { name: 'Megahertz', factor: 1000000 },
          'ghz': { name: 'Gigahertz', factor: 1000000000 }
        }
      },

      // Engineering & Scientific
      pressure: {
        name: 'Pressure',
        description: 'Convert between pressure units',
        category: 'engineering',
        icon: 'gauge',
        examples: ['Pa', 'psi', 'bar', 'atm'],
        units: {
          'pa': { name: 'Pascals', factor: 1 },
          'kpa': { name: 'Kilopascals', factor: 1000 },
          'mpa': { name: 'Megapascals', factor: 1000000 },
          'bar': { name: 'Bars', factor: 100000 },
          'psi': { name: 'PSI', factor: 6894.76 },
          'atm': { name: 'Atmospheres', factor: 101325 },
          'torr': { name: 'Torr', factor: 133.322 }
        }
      },

      energy: {
        name: 'Energy',
        description: 'Convert between energy units',
        category: 'engineering',
        icon: 'battery',
        examples: ['J', 'cal', 'kWh', 'BTU'],
        units: {
          'j': { name: 'Joules', factor: 1 },
          'kj': { name: 'Kilojoules', factor: 1000 },
          'cal': { name: 'Calories', factor: 4.184 },
          'kcal': { name: 'Kilocalories', factor: 4184 },
          'wh': { name: 'Watt Hours', factor: 3600 },
          'kwh': { name: 'Kilowatt Hours', factor: 3600000 },
          'btu': { name: 'BTU', factor: 1055.06 }
        }
      },

      power: {
        name: 'Power',
        description: 'Convert between power units',
        category: 'engineering',
        icon: 'zap',
        examples: ['W', 'kW', 'hp', 'BTU/h'],
        units: {
          'w': { name: 'Watts', factor: 1 },
          'kw': { name: 'Kilowatts', factor: 1000 },
          'mw': { name: 'Megawatts', factor: 1000000 },
          'hp': { name: 'Horsepower', factor: 745.7 },
          'btu_h': { name: 'BTU per Hour', factor: 0.293071 }
        }
      },

      force: {
        name: 'Force',
        description: 'Convert between force units',
        category: 'engineering',
        icon: 'arrow-right',
        examples: ['N', 'lbf', 'kgf', 'dyn'],
        units: {
          'n': { name: 'Newtons', factor: 1 },
          'kn': { name: 'Kilonewtons', factor: 1000 },
          'lbf': { name: 'Pound-force', factor: 4.44822 },
          'kgf': { name: 'Kilogram-force', factor: 9.80665 },
          'dyn': { name: 'Dynes', factor: 0.00001 }
        }
      },

      time: {
        name: 'Time',
        description: 'Convert between time units',
        category: 'measurement',
        icon: 'clock',
        examples: ['s', 'min', 'h', 'day'],
        units: {
          'ms': { name: 'Milliseconds', factor: 0.001 },
          's': { name: 'Seconds', factor: 1 },
          'min': { name: 'Minutes', factor: 60 },
          'h': { name: 'Hours', factor: 3600 },
          'day': { name: 'Days', factor: 86400 },
          'week': { name: 'Weeks', factor: 604800 },
          'year': { name: 'Years', factor: 31557600 }
        }
      }
    };
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Filter tabs
    document.querySelectorAll('.filters__tab').forEach(tab => {
      tab.addEventListener('click', (e) => this.handleTabClick(e));
      tab.addEventListener('keydown', (e) => this.handleTabKeydown(e));
    });

    // Converter cards
    document.addEventListener('click', (e) => {
      if (e.target.closest('.card')) {
        this.handleCardClick(e);
      }
    });

    // Modal events
    const modal = document.getElementById('converterModal');
    const closeBtn = modal.querySelector('.modal__close');
    const backdrop = modal.querySelector('.modal__backdrop');

    closeBtn.addEventListener('click', () => this.closeModal());
    backdrop.addEventListener('click', () => this.closeModal());
    
    // Escape key to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('modal--active')) {
        this.closeModal();
      }
    });

    // Converter controls
    document.getElementById('fromValue').addEventListener('input', 
      this.debounce(() => this.performConversion(), 100));
    document.getElementById('fromUnit').addEventListener('change', () => this.performConversion());
    document.getElementById('toUnit').addEventListener('change', () => this.performConversion());
    document.getElementById('swapBtn').addEventListener('click', () => this.swapUnits());
  }

  /**
   * Setup accessibility features
   */
  setupAccessibility() {
    // Announce region for screen readers
    const convertersGrid = document.getElementById('convertersGrid');
    convertersGrid.setAttribute('aria-live', 'polite');
    
    // Set up roving tabindex for filter tabs
    this.setupRovingTabindex();
  }

  /**
   * Set up roving tabindex for filter tabs
   */
  setupRovingTabindex() {
    const tabs = document.querySelectorAll('.filters__tab');
    tabs.forEach((tab, index) => {
      if (index === 0) {
        tab.setAttribute('tabindex', '0');
      } else {
        tab.setAttribute('tabindex', '-1');
      }
    });
  }

  /**
   * Handle tab click events
   */
  handleTabClick(e) {
    this.performanceStart = performance.now();
    
    const clickedTab = e.currentTarget;
    const category = clickedTab.dataset.category;
    
    // Update active state
    document.querySelectorAll('.filters__tab').forEach(tab => {
      tab.classList.remove('filters__tab--active');
      tab.setAttribute('aria-selected', 'false');
      tab.setAttribute('tabindex', '-1');
    });
    
    clickedTab.classList.add('filters__tab--active');
    clickedTab.setAttribute('aria-selected', 'true');
    clickedTab.setAttribute('tabindex', '0');
    
    // Filter cards
    this.activeCategory = category;
    this.filterConverterCards();
    
    this.measurePerformance('Tab navigation');
  }

  /**
   * Handle keyboard navigation for tabs
   */
  handleTabKeydown(e) {
    const tabs = Array.from(document.querySelectorAll('.filters__tab'));
    const currentIndex = tabs.indexOf(e.target);
    let newIndex = currentIndex;

    switch (e.key) {
      case 'ArrowLeft':
        newIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
        break;
      case 'ArrowRight':
        newIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    tabs[newIndex].focus();
    tabs[newIndex].click();
  }

  /**
   * Handle converter card clicks
   */
  handleCardClick(e) {
    this.performanceStart = performance.now();
    
    const card = e.target.closest('.card');
    const converterType = card.dataset.converter;
    
    this.openConverter(converterType);
    this.measurePerformance('Card click to modal open');
  }

  /**
   * Render converter cards
   */
  renderConverterCards() {
    const grid = document.getElementById('convertersGrid');
    const cards = Object.entries(this.converters).map(([key, converter]) => {
      return this.createConverterCard(key, converter);
    }).join('');
    
    grid.innerHTML = cards;
  }

  /**
   * Create individual converter card HTML
   */
  createConverterCard(key, converter) {
    const iconSvg = this.getIconSvg(converter.icon);
    const examples = converter.examples.join(', ');
    
    return `
      <div class="card" data-converter="${key}" data-category="${converter.category}" 
           tabindex="0" role="button" aria-label="Open ${converter.name} converter">
        <div class="card__header">
          <div class="card__icon">
            ${iconSvg}
          </div>
          <div>
            <h3 class="card__title">${converter.name}</h3>
          </div>
        </div>
        <p class="card__description">${converter.description}</p>
        <div class="card__examples">
          ${converter.examples.map(ex => `<span class="card__example">${ex}</span>`).join('')}
        </div>
      </div>
    `;
  }

  /**
   * Get SVG icon for converter type
   */
  getIconSvg(iconType) {
    const icons = {
      ruler: '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66L10.3 16.5a2 2 0 0 1-2.83-2.83l8.49-8.49"></path>',
      weight: '<path d="M20 14c0-2.5-.8-4.8-2.2-6.7L12 2 6.2 7.3C4.8 9.2 4 11.5 4 14a8 8 0 1 0 16 0z"></path>',
      square: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>',
      box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>',
      thermometer: '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"></path>',
      zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>',
      'hard-drive': '<line x1="22" y1="12" x2="2" y2="12"></line><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path><line x1="6" y1="16" x2="6.01" y2="16"></line><line x1="10" y1="16" x2="10.01" y2="16"></line>',
      radio: '<circle cx="12" cy="12" r="2"></circle><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"></path>',
      gauge: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7z"></path>',
      battery: '<rect x="1" y="6" width="18" height="12" rx="2" ry="2"></rect><line x1="23" y1="13" x2="23" y2="11"></line>',
      'arrow-right': '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>',
      clock: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>'
    };
    
    return `<svg class="icon__feathericons" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">${icons[iconType] || icons.ruler}</svg>`;
  }

  /**
   * Filter converter cards based on category
   */
  filterConverterCards() {
    const cards = document.querySelectorAll('.card');
    
    cards.forEach(card => {
      const cardCategory = card.dataset.category;
      const shouldShow = this.activeCategory === 'all' || cardCategory === this.activeCategory;
      
      card.style.display = shouldShow ? 'block' : 'none';
      card.setAttribute('aria-hidden', !shouldShow);
    });
  }

  /**
   * Open converter modal
   */
  openConverter(converterType) {
    this.currentConverter = this.converters[converterType];
    const modal = document.getElementById('converterModal');
    const title = document.getElementById('modalTitle');
    
    title.textContent = this.currentConverter.name;
    
    // Populate unit selects
    this.populateUnitSelects();
    
    // Show modal
    modal.classList.add('modal--active');
    modal.setAttribute('aria-hidden', 'false');
    
    // Focus management
    const firstInput = modal.querySelector('input, select, button');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 100);
    }
    
    // Trap focus in modal
    this.trapFocus(modal);
  }

  /**
   * Close converter modal
   */
  closeModal() {
    const modal = document.getElementById('converterModal');
    modal.classList.remove('modal--active');
    modal.setAttribute('aria-hidden', 'true');
    
    // Clear inputs
    document.getElementById('fromValue').value = '';
    document.getElementById('toValue').value = '';
    document.getElementById('formulaText').textContent = '';
    
    // Return focus to triggering card
    const activeCard = document.querySelector(`[data-converter="${Object.keys(this.converters).find(key => this.converters[key] === this.currentConverter)}"]`);
    if (activeCard) {
      activeCard.focus();
    }
    
    this.currentConverter = null;
  }

  /**
   * Populate unit select dropdowns
   */
  populateUnitSelects() {
    const fromSelect = document.getElementById('fromUnit');
    const toSelect = document.getElementById('toUnit');
    
    const options = Object.entries(this.currentConverter.units).map(([key, unit]) => {
      return `<option value="${key}">${unit.name}</option>`;
    }).join('');
    
    fromSelect.innerHTML = options;
    toSelect.innerHTML = options;
    
    // Set default selections
    const unitKeys = Object.keys(this.currentConverter.units);
    if (unitKeys.length > 1) {
      toSelect.selectedIndex = 1;
    }
  }

  /**
   * Perform unit conversion
   */
  performConversion() {
    const fromValue = parseFloat(document.getElementById('fromValue').value);
    const fromUnit = document.getElementById('fromUnit').value;
    const toUnit = document.getElementById('toUnit').value;
    const toValueInput = document.getElementById('toValue');
    const formulaText = document.getElementById('formulaText');
    
    if (isNaN(fromValue) || fromValue === '') {
      toValueInput.value = '';
      formulaText.textContent = '';
      return;
    }
    
    let result;
    let formula = '';
    
    if (this.currentConverter.customConversion) {
      // Handle temperature conversions
      result = this.convertTemperature(fromValue, fromUnit, toUnit);
      formula = this.getTemperatureFormula(fromUnit, toUnit);
    } else {
      // Standard factor-based conversion
      const fromFactor = this.currentConverter.units[fromUnit].factor;
      const toFactor = this.currentConverter.units[toUnit].factor;
      
      result = (fromValue * fromFactor) / toFactor;
      formula = `${fromValue} × ${fromFactor} ÷ ${toFactor} = ${result}`;
    }
    
    // Format result
    const formattedResult = this.formatNumber(result);
    toValueInput.value = formattedResult;
    formulaText.textContent = formula;
    
    // Announce to screen readers
    const announcement = `${fromValue} ${this.currentConverter.units[fromUnit].name} equals ${formattedResult} ${this.currentConverter.units[toUnit].name}`;
    this.announceToScreenReader(announcement);
  }

  /**
   * Convert temperature units
   */
  convertTemperature(value, fromUnit, toUnit) {
    if (fromUnit === toUnit) return value;
    
    // Convert to Celsius first
    let celsius;
    switch (fromUnit) {
      case 'c':
        celsius = value;
        break;
      case 'f':
        celsius = (value - 32) * 5/9;
        break;
      case 'k':
        celsius = value - 273.15;
        break;
      case 'r':
        celsius = (value - 491.67) * 5/9;
        break;
      default:
        return value;
    }
    
    // Convert from Celsius to target
    switch (toUnit) {
      case 'c':
        return celsius;
      case 'f':
        return celsius * 9/5 + 32;
      case 'k':
        return celsius + 273.15;
      case 'r':
        return (celsius + 273.15) * 9/5;
      default:
        return celsius;
    }
  }

  /**
   * Get temperature conversion formula
   */
  getTemperatureFormula(fromUnit, toUnit) {
    const formulas = {
      'c-f': '°C × 9/5 + 32 = °F',
      'f-c': '(°F - 32) × 5/9 = °C',
      'c-k': '°C + 273.15 = K',
      'k-c': 'K - 273.15 = °C',
      'f-k': '(°F - 32) × 5/9 + 273.15 = K',
      'k-f': '(K - 273.15) × 9/5 + 32 = °F'
    };
    
    return formulas[`${fromUnit}-${toUnit}`] || 'Direct conversion';
  }

  /**
   * Swap from and to units
   */
  swapUnits() {
    const fromSelect = document.getElementById('fromUnit');
    const toSelect = document.getElementById('toUnit');
    const fromValue = document.getElementById('fromValue');
    const toValue = document.getElementById('toValue');
    
    // Swap select values
    const tempUnit = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = tempUnit;
    
    // Swap input values
    const tempValue = fromValue.value;
    fromValue.value = toValue.value;
    toValue.value = tempValue;
    
    // Perform conversion
    this.performConversion();
    
    // Focus management
    fromValue.focus();
  }

  /**
   * Format number for display
   */
  formatNumber(num) {
    if (Math.abs(num) >= 1e21) return num.toExponential(6);
    if (Math.abs(num) < 1e-6 && num !== 0) return num.toExponential(6);
    
    const precision = Math.abs(num) >= 1 ? 6 : 8;
    return parseFloat(num.toPrecision(precision)).toString();
  }

  /**
   * Announce results to screen readers
   */
  announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.position = 'absolute';
    announcement.style.left = '-10000px';
    announcement.style.width = '1px';
    announcement.style.height = '1px';
    announcement.style.overflow = 'hidden';
    
    document.body.appendChild(announcement);
    announcement.textContent = message;
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  /**
   * Trap focus within modal
   */
  trapFocus(element) {
    const focusableElementsString = 'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex="0"], [contenteditable]';
    
    let focusableElements = element.querySelectorAll(focusableElementsString);
    focusableElements = Array.prototype.slice.call(focusableElements);
    
    const firstTabStop = focusableElements[0];
    const lastTabStop = focusableElements[focusableElements.length - 1];
    
    element.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstTabStop) {
            e.preventDefault();
            lastTabStop.focus();
          }
        } else {
          if (document.activeElement === lastTabStop) {
            e.preventDefault();
            firstTabStop.focus();
          }
        }
      }
    });
  }

  /**
   * Debounce function for performance
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Measure and log performance metrics
   */
  measurePerformance(operation) {
    if (this.performanceStart) {
      const duration = performance.now() - this.performanceStart;
      
      // Log if operation exceeds budget
      if (duration > 100) {
        console.warn(`Performance: ${operation} took ${duration.toFixed(2)}ms (budget: 100ms)`);
      } else {
        console.log(`Performance: ${operation} completed in ${duration.toFixed(2)}ms`);
      }
      
      this.performanceStart = null;
    }
  }

  /**
   * Show loading state
   */
  showLoading() {
    const loading = document.getElementById('loadingState');
    loading.classList.add('loading--active');
    loading.setAttribute('aria-hidden', 'false');
  }

  /**
   * Hide loading state
   */
  hideLoading() {
    const loading = document.getElementById('loadingState');
    loading.classList.remove('loading--active');
    loading.setAttribute('aria-hidden', 'true');
  }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new UnitConverter();
});

// Service Worker registration for PWA capabilities
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}
