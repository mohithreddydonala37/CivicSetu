export interface AuthorityInfo {
  authority_name: string;
  authority_email: string;
}

export type WardName = `Ward ${number}`;
export type IssueCategory =
  | 'streetlight'
  | 'drainage'
  | 'road_damage'
  | 'encroachment'
  | 'unsafe_area'
  | 'dumping';

export type WardCategoryKey = `${WardName}|${IssueCategory}`;

export const wardAuthorityMap: Record<WardCategoryKey, AuthorityInfo> = {
  // Ward 1 - City Center
  'Ward 1|streetlight': {
    authority_name: 'Municipal Lighting Department - Central',
    authority_email: 'lighting.central@nmc.civic.in',
  },
  'Ward 1|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone A',
    authority_email: 'drainage.zoneA@nmc.civic.in',
  },
  'Ward 1|road_damage': {
    authority_name: 'Road Maintenance Division - Central',
    authority_email: 'roads.central@nmc.civic.in',
  },
  'Ward 1|encroachment': {
    authority_name: 'Anti-Encroachment Cell - Central',
    authority_email: 'anti.encroach.central@nmc.civic.in',
  },
  'Ward 1|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - Central',
    authority_email: 'safety.central@police.civic.in',
  },
  'Ward 1|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 2 - North Business District
  'Ward 2|streetlight': {
    authority_name: 'Municipal Lighting Department - North',
    authority_email: 'lighting.north@nmc.civic.in',
  },
  'Ward 2|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone B',
    authority_email: 'drainage.zoneB@nmc.civic.in',
  },
  'Ward 2|road_damage': {
    authority_name: 'Road Maintenance Division - North',
    authority_email: 'roads.north@nmc.civic.in',
  },
  'Ward 2|encroachment': {
    authority_name: 'Anti-Encroachment Cell - North',
    authority_email: 'anti.encroach.north@nmc.civic.in',
  },
  'Ward 2|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - North',
    authority_email: 'safety.north@police.civic.in',
  },
  'Ward 2|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 3 - Residential North
  'Ward 3|streetlight': {
    authority_name: 'Municipal Lighting Department - North',
    authority_email: 'lighting.north@nmc.civic.in',
  },
  'Ward 3|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone B',
    authority_email: 'drainage.zoneB@nmc.civic.in',
  },
  'Ward 3|road_damage': {
    authority_name: 'Road Maintenance Division - North',
    authority_email: 'roads.north@nmc.civic.in',
  },
  'Ward 3|encroachment': {
    authority_name: 'Anti-Encroachment Cell - North',
    authority_email: 'anti.encroach.north@nmc.civic.in',
  },
  'Ward 3|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - North',
    authority_email: 'safety.north@police.civic.in',
  },
  'Ward 3|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 4 - Industrial Area
  'Ward 4|streetlight': {
    authority_name: 'Municipal Lighting Department - East',
    authority_email: 'lighting.east@nmc.civic.in',
  },
  'Ward 4|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone C',
    authority_email: 'drainage.zoneC@nmc.civic.in',
  },
  'Ward 4|road_damage': {
    authority_name: 'Road Maintenance Division - East',
    authority_email: 'roads.east@nmc.civic.in',
  },
  'Ward 4|encroachment': {
    authority_name: 'Anti-Encroachment Cell - East',
    authority_email: 'anti.encroach.east@nmc.civic.in',
  },
  'Ward 4|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - East',
    authority_email: 'safety.east@police.civic.in',
  },
  'Ward 4|dumping': {
    authority_name: 'Waste Management & Environmental Health - Industrial',
    authority_email: 'waste.industrial@nmc.civic.in',
  },

  // Ward 5 - East Residential
  'Ward 5|streetlight': {
    authority_name: 'Municipal Lighting Department - East',
    authority_email: 'lighting.east@nmc.civic.in',
  },
  'Ward 5|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone C',
    authority_email: 'drainage.zoneC@nmc.civic.in',
  },
  'Ward 5|road_damage': {
    authority_name: 'Road Maintenance Division - East',
    authority_email: 'roads.east@nmc.civic.in',
  },
  'Ward 5|encroachment': {
    authority_name: 'Anti-Encroachment Cell - East',
    authority_email: 'anti.encroach.east@nmc.civic.in',
  },
  'Ward 5|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - East',
    authority_email: 'safety.east@police.civic.in',
  },
  'Ward 5|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 6 - South Business
  'Ward 6|streetlight': {
    authority_name: 'Municipal Lighting Department - South',
    authority_email: 'lighting.south@nmc.civic.in',
  },
  'Ward 6|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone D',
    authority_email: 'drainage.zoneD@nmc.civic.in',
  },
  'Ward 6|road_damage': {
    authority_name: 'Road Maintenance Division - South',
    authority_email: 'roads.south@nmc.civic.in',
  },
  'Ward 6|encroachment': {
    authority_name: 'Anti-Encroachment Cell - South',
    authority_email: 'anti.encroach.south@nmc.civic.in',
  },
  'Ward 6|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - South',
    authority_email: 'safety.south@police.civic.in',
  },
  'Ward 6|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 7 - South Residential
  'Ward 7|streetlight': {
    authority_name: 'Municipal Lighting Department - South',
    authority_email: 'lighting.south@nmc.civic.in',
  },
  'Ward 7|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone D',
    authority_email: 'drainage.zoneD@nmc.civic.in',
  },
  'Ward 7|road_damage': {
    authority_name: 'Road Maintenance Division - South',
    authority_email: 'roads.south@nmc.civic.in',
  },
  'Ward 7|encroachment': {
    authority_name: 'Anti-Encroachment Cell - South',
    authority_email: 'anti.encroach.south@nmc.civic.in',
  },
  'Ward 7|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - South',
    authority_email: 'safety.south@police.civic.in',
  },
  'Ward 7|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 8 - West Business
  'Ward 8|streetlight': {
    authority_name: 'Municipal Lighting Department - West',
    authority_email: 'lighting.west@nmc.civic.in',
  },
  'Ward 8|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone E',
    authority_email: 'drainage.zoneE@nmc.civic.in',
  },
  'Ward 8|road_damage': {
    authority_name: 'Road Maintenance Division - West',
    authority_email: 'roads.west@nmc.civic.in',
  },
  'Ward 8|encroachment': {
    authority_name: 'Anti-Encroachment Cell - West',
    authority_email: 'anti.encroach.west@nmc.civic.in',
  },
  'Ward 8|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - West',
    authority_email: 'safety.west@police.civic.in',
  },
  'Ward 8|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 9 - West Residential
  'Ward 9|streetlight': {
    authority_name: 'Municipal Lighting Department - West',
    authority_email: 'lighting.west@nmc.civic.in',
  },
  'Ward 9|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone E',
    authority_email: 'drainage.zoneE@nmc.civic.in',
  },
  'Ward 9|road_damage': {
    authority_name: 'Road Maintenance Division - West',
    authority_email: 'roads.west@nmc.civic.in',
  },
  'Ward 9|encroachment': {
    authority_name: 'Anti-Encroachment Cell - West',
    authority_email: 'anti.encroach.west@nmc.civic.in',
  },
  'Ward 9|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - West',
    authority_email: 'safety.west@police.civic.in',
  },
  'Ward 9|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 10 - Suburban North
  'Ward 10|streetlight': {
    authority_name: 'Municipal Lighting Department - North',
    authority_email: 'lighting.north@nmc.civic.in',
  },
  'Ward 10|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone B',
    authority_email: 'drainage.zoneB@nmc.civic.in',
  },
  'Ward 10|road_damage': {
    authority_name: 'Road Maintenance Division - North',
    authority_email: 'roads.north@nmc.civic.in',
  },
  'Ward 10|encroachment': {
    authority_name: 'Anti-Encroachment Cell - North',
    authority_email: 'anti.encroach.north@nmc.civic.in',
  },
  'Ward 10|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - North',
    authority_email: 'safety.north@police.civic.in',
  },
  'Ward 10|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 11 - Suburban East
  'Ward 11|streetlight': {
    authority_name: 'Municipal Lighting Department - East',
    authority_email: 'lighting.east@nmc.civic.in',
  },
  'Ward 11|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone C',
    authority_email: 'drainage.zoneC@nmc.civic.in',
  },
  'Ward 11|road_damage': {
    authority_name: 'Road Maintenance Division - East',
    authority_email: 'roads.east@nmc.civic.in',
  },
  'Ward 11|encroachment': {
    authority_name: 'Anti-Encroachment Cell - East',
    authority_email: 'anti.encroach.east@nmc.civic.in',
  },
  'Ward 11|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - East',
    authority_email: 'safety.east@police.civic.in',
  },
  'Ward 11|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 12 - Suburban South
  'Ward 12|streetlight': {
    authority_name: 'Municipal Lighting Department - South',
    authority_email: 'lighting.south@nmc.civic.in',
  },
  'Ward 12|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone D',
    authority_email: 'drainage.zoneD@nmc.civic.in',
  },
  'Ward 12|road_damage': {
    authority_name: 'Road Maintenance Division - South',
    authority_email: 'roads.south@nmc.civic.in',
  },
  'Ward 12|encroachment': {
    authority_name: 'Anti-Encroachment Cell - South',
    authority_email: 'anti.encroach.south@nmc.civic.in',
  },
  'Ward 12|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - South',
    authority_email: 'safety.south@police.civic.in',
  },
  'Ward 12|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 13 - Suburban West
  'Ward 13|streetlight': {
    authority_name: 'Municipal Lighting Department - West',
    authority_email: 'lighting.west@nmc.civic.in',
  },
  'Ward 13|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone E',
    authority_email: 'drainage.zoneE@nmc.civic.in',
  },
  'Ward 13|road_damage': {
    authority_name: 'Road Maintenance Division - West',
    authority_email: 'roads.west@nmc.civic.in',
  },
  'Ward 13|encroachment': {
    authority_name: 'Anti-Encroachment Cell - West',
    authority_email: 'anti.encroach.west@nmc.civic.in',
  },
  'Ward 13|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - West',
    authority_email: 'safety.west@police.civic.in',
  },
  'Ward 13|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 14 - Suburban Central
  'Ward 14|streetlight': {
    authority_name: 'Municipal Lighting Department - Central',
    authority_email: 'lighting.central@nmc.civic.in',
  },
  'Ward 14|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone A',
    authority_email: 'drainage.zoneA@nmc.civic.in',
  },
  'Ward 14|road_damage': {
    authority_name: 'Road Maintenance Division - Central',
    authority_email: 'roads.central@nmc.civic.in',
  },
  'Ward 14|encroachment': {
    authority_name: 'Anti-Encroachment Cell - Central',
    authority_email: 'anti.encroach.central@nmc.civic.in',
  },
  'Ward 14|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - Central',
    authority_email: 'safety.central@police.civic.in',
  },
  'Ward 14|dumping': {
    authority_name: 'Waste Management & Environmental Health',
    authority_email: 'waste.management@nmc.civic.in',
  },

  // Ward 15 - Rural Periphery
  'Ward 15|streetlight': {
    authority_name: 'Municipal Lighting Department - Periphery',
    authority_email: 'lighting.periphery@nmc.civic.in',
  },
  'Ward 15|drainage': {
    authority_name: 'Drainage & Sewerage Board - Zone F',
    authority_email: 'drainage.zoneF@nmc.civic.in',
  },
  'Ward 15|road_damage': {
    authority_name: 'Road Maintenance Division - Periphery',
    authority_email: 'roads.periphery@nmc.civic.in',
  },
  'Ward 15|encroachment': {
    authority_name: 'Anti-Encroachment Cell - Periphery',
    authority_email: 'anti.encroach.periphery@nmc.civic.in',
  },
  'Ward 15|unsafe_area': {
    authority_name: 'Public Safety & Traffic Police - Periphery',
    authority_email: 'safety.periphery@police.civic.in',
  },
  'Ward 15|dumping': {
    authority_name: 'Waste Management & Environmental Health - Rural',
    authority_email: 'waste.rural@nmc.civic.in',
  },
};

// Default authority for unmapped combinations
export const defaultAuthority: AuthorityInfo = {
  authority_name: 'Civic Grievance Management System',
  authority_email: 'grievances@nmc.civic.in',
};
