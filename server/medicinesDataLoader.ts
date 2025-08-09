import fs from 'fs';
import path from 'path';
import { type InsertMedicine } from '@shared/schema';

interface UzpharmMedicine {
  DT_RowId: string;
  blank_num: string;
  country: string;
  customer: string;
  manufacturer: string;
  reg_num: string;
  series: string;
  sert_date: string;
  sert_org: string;
  title: string;
  title_2: string;
  year: string;
}

export class MedicinesDataLoader {
  private static readonly MEDICINES_FILE_PATH = path.join(process.cwd(), 'attached_assets/uzpharm_all_medicines_1754703626705.json');
  
  /**
   * Load real medicines data from Uzbekistan registry
   */
  static async loadRealMedicinesData(): Promise<UzpharmMedicine[]> {
    try {
      const rawData = fs.readFileSync(this.MEDICINES_FILE_PATH, 'utf8');
      const medicines: UzpharmMedicine[] = JSON.parse(rawData);
      return medicines;
    } catch (error) {
      console.error('Error loading medicines data:', error);
      return [];
    }
  }

  /**
   * Convert Uzbekistan registry medicine to our system format
   */
  static convertToSystemMedicine(uzMedicine: UzpharmMedicine, pharmacyId: string): InsertMedicine {
    // Extract dosage and form from title
    const title = uzMedicine.title.trim();
    let category = 'otc';
    let requiresPrescription = false;
    
    // Categorize based on medicine name and properties
    if (this.isPrescriptionMedicine(title)) {
      category = 'prescription';
      requiresPrescription = true;
    } else if (this.isVitaminSupplement(title)) {
      category = 'vitamins';
    }

    // Generate realistic price based on medicine type and manufacturer
    const price = this.generateRealisticPrice(title, uzMedicine.country);
    
    // Generate stock level
    const stock = Math.floor(Math.random() * 200) + 50; // 50-250 units
    
    return {
      name: title,
      description: `${title} - Certified medicine from ${uzMedicine.manufacturer}. Registration: ${uzMedicine.reg_num}`,
      category,
      price: price.toString(),
      stock,
      requiresPrescription,
      manufacturer: uzMedicine.manufacturer,
      dosage: this.extractDosage(title),
      imageUrl: this.generateMedicineImageUrl(category),
      pharmacyId,
      regNumber: uzMedicine.reg_num,
      blankNumber: uzMedicine.blank_num,
      country: uzMedicine.country,
      customer: uzMedicine.customer,
      series: uzMedicine.series,
      certDate: uzMedicine.sert_date,
      certOrg: uzMedicine.sert_org,
      year: uzMedicine.year,
      isActive: true
    };
  }

  /**
   * Check if medicine requires prescription
   */
  private static isPrescriptionMedicine(title: string): boolean {
    const prescriptionKeywords = [
      'ципрофлоксацин', 'амоксициллин', 'антибиотик', 'ампициллин',
      'кортизон', 'гормон', 'инсулин', 'диазепам', 'морфин',
      'кодеин', 'трамадол', 'преднизолон', 'дексаметазон'
    ];
    
    const lowerTitle = title.toLowerCase();
    return prescriptionKeywords.some(keyword => lowerTitle.includes(keyword));
  }

  /**
   * Check if medicine is vitamin/supplement
   */
  private static isVitaminSupplement(title: string): boolean {
    const vitaminKeywords = [
      'витамин', 'аскорбиновая кислота', 'аскорутин', 'кальций',
      'магний', 'железо', 'фолиевая кислота', 'рыбий жир'
    ];
    
    const lowerTitle = title.toLowerCase();
    return vitaminKeywords.some(keyword => lowerTitle.includes(keyword));
  }

  /**
   * Extract dosage information from title
   */
  private static extractDosage(title: string): string {
    // Match common dosage patterns
    const dosagePatterns = [
      /(\d+)\s*(мг|mg)/i,
      /(\d+)\s*(г|g)/i,
      /(\d+)\s*(мл|ml)/i,
      /№\s*(\d+)/i
    ];

    for (const pattern of dosagePatterns) {
      const match = title.match(pattern);
      if (match) {
        return match[0];
      }
    }

    return 'See package';
  }

  /**
   * Generate realistic price based on medicine properties
   */
  private static generateRealisticPrice(title: string, country: string): number {
    let basePrice = 15000; // Base price in UZS (som)

    // Adjust price based on country of origin
    if (country.toLowerCase().includes('германия') || country.toLowerCase().includes('швейцария')) {
      basePrice *= 3; // European medicines are more expensive
    } else if (country.toLowerCase().includes('индия') || country.toLowerCase().includes('хитой')) {
      basePrice *= 0.7; // Indian/Chinese medicines are cheaper
    } else if (country.toLowerCase().includes('узбекистон')) {
      basePrice *= 0.5; // Local medicines are cheapest
    }

    // Adjust based on medicine type
    if (this.isPrescriptionMedicine(title)) {
      basePrice *= 2; // Prescription medicines cost more
    }

    if (this.isVitaminSupplement(title)) {
      basePrice *= 1.2; // Vitamins have moderate pricing
    }

    // Add randomness for realistic variation
    const variation = 0.8 + Math.random() * 0.4; // ±20% variation
    return Math.round(basePrice * variation);
  }

  /**
   * Generate appropriate image URL based on category
   */
  private static generateMedicineImageUrl(category: string): string {
    const imageUrls = {
      prescription: [
        "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=300&h=200&fit=crop",
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&h=200&fit=crop"
      ],
      otc: [
        "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=300&h=200&fit=crop",
        "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300&h=200&fit=crop"
      ],
      vitamins: [
        "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=200&fit=crop",
        "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300&h=200&fit=crop"
      ]
    };

    const categoryImages = imageUrls[category as keyof typeof imageUrls] || imageUrls.otc;
    return categoryImages[Math.floor(Math.random() * categoryImages.length)];
  }

  /**
   * Get sample of real medicines for initial seeding
   */
  static async getSampleMedicines(pharmacyIds: string[], sampleSize: number = 100): Promise<InsertMedicine[]> {
    const allMedicines = await this.loadRealMedicinesData();
    
    if (allMedicines.length === 0) {
      console.warn('No real medicines data available, returning empty array');
      return [];
    }

    // Take a diverse sample
    const sampleMedicines: InsertMedicine[] = [];
    const samplesPerPharmacy = Math.ceil(sampleSize / pharmacyIds.length);

    for (let i = 0; i < pharmacyIds.length; i++) {
      const pharmacyId = pharmacyIds[i];
      const startIndex = i * samplesPerPharmacy;
      const endIndex = Math.min(startIndex + samplesPerPharmacy, Math.min(allMedicines.length, sampleSize));

      for (let j = startIndex; j < endIndex; j++) {
        const uzMedicine = allMedicines[j];
        if (uzMedicine && uzMedicine.title) {
          sampleMedicines.push(this.convertToSystemMedicine(uzMedicine, pharmacyId));
        }
      }
    }

    return sampleMedicines;
  }
}