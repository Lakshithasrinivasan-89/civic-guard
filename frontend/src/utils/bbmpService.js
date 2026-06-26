const BBMP_OFFICES = [
  {
    key: 'koramangala',
    name: 'BBMP Koramangala Ward Office (Ward 151)',
    address: '8th Main Rd, Koramangala 3rd Block, Near Post Office, Bengaluru, Karnataka 560034',
    phone: '080-22975850',
    email: 'ward151.koramangala@bbmp.gov.in',
    officer: 'Mr. Suresh Kumar (Assistant Revenue Officer)',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150'
  },
  {
    key: 'indiranagar',
    name: 'BBMP Indiranagar Ward Office (Ward 80)',
    address: '12th Main Road, Stage 2, Hoysala Nagar, Indiranagar, Bengaluru, Karnataka 560038',
    phone: '080-22975800',
    email: 'ward80.indiranagar@bbmp.gov.in',
    officer: 'Mrs. Priya N. (Ward Executive Engineer)',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150&h=150'
  },
  {
    key: 'jayanagar',
    name: 'BBMP Jayanagar Ward Office (Ward 128)',
    address: '30th Cross Rd, Jayanagar 4th T Block, Bengaluru, Karnataka 560041',
    phone: '080-22975900',
    email: 'ward128.jayanagar@bbmp.gov.in',
    officer: 'Mr. Ananth Murthy (Assistant Executive Engineer)',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150'
  },
  {
    key: 'whitefield',
    name: 'BBMP Whitefield Ward Office (Ward 84)',
    address: 'Whitefield Main Rd, Near Inner Circle Ground, Whitefield, Bengaluru, Karnataka 560066',
    phone: '080-22976000',
    email: 'ward84.whitefield@bbmp.gov.in',
    officer: 'Mrs. Shalini Reddy (Health Inspector / Ward Coordinator)',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150'
  },
  {
    key: 'malleshwaram',
    name: 'BBMP Malleshwaram Ward Office (Ward 65)',
    address: '2nd Cross Rd, Malleshwaram, Near Malleshwaram Grounds, Bengaluru, Karnataka 560003',
    phone: '080-22976100',
    email: 'ward65.malleswaram@bbmp.gov.in',
    officer: 'Mr. Ranganath S. (Assistant Revenue Officer)',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150&h=150'
  },
  {
    key: 'central',
    name: 'BBMP Central Zone Office (Hudson Circle)',
    address: 'BBMP Head Office, Corporation Circle, Hudson Circle, Bengaluru, Karnataka 560002',
    phone: '080-22221188',
    email: 'commissioner@bbmp.gov.in',
    officer: 'Chief Commissioner, BBMP (Nodal Officer)',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=150&h=150'
  }
];

/**
 * Finds the nearest BBMP office based on location text.
 * Performs simple keyword matching on the location description.
 * 
 * @param {string} locationText - Location string entered by the user
 * @returns {object} nearest BBMP office details
 */
export function getNearestBbmpOffice(locationText) {
  if (!locationText) return BBMP_OFFICES[BBMP_OFFICES.length - 1];
  
  const text = locationText.toLowerCase();

  for (const office of BBMP_OFFICES) {
    if (office.key !== 'central' && text.includes(office.key)) {
      return office;
    }
  }

  // Check generic areas to map to closest zones
  if (text.includes('mg road') || text.includes('cbd') || text.includes('hudson') || text.includes('shivajinagar')) {
    return BBMP_OFFICES.find(o => o.key === 'central');
  }
  if (text.includes('hsr') || text.includes('bellandur') || text.includes('sarjapur')) {
    return BBMP_OFFICES.find(o => o.key === 'koramangala');
  }
  if (text.includes('hal') || text.includes('domlur') || text.includes('marathahalli')) {
    return BBMP_OFFICES.find(o => o.key === 'indiranagar');
  }
  if (text.includes('jp nagar') || text.includes('banashankari') || text.includes('btm')) {
    return BBMP_OFFICES.find(o => o.key === 'jayanagar');
  }
  if (text.includes('kadugodi') || text.includes('hoodi') || text.includes('varthur') || text.includes('itpl')) {
    return BBMP_OFFICES.find(o => o.key === 'whitefield');
  }
  if (text.includes('yeshwanthpur') || text.includes('rajajinagar') || text.includes('sadashivanagar')) {
    return BBMP_OFFICES.find(o => o.key === 'malleshwaram');
  }

  // If no keyword matches, select a default or pseudo-random office based on location text length
  const defaultIdx = locationText.length % (BBMP_OFFICES.length - 1);
  return BBMP_OFFICES[defaultIdx];
}
