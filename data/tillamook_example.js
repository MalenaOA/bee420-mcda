/* Tillamook example for the class activity: the three alternatives of Lecture 18 (FRLA, BWR, E&RH) and two example AHP members. Each alternative has 1 to 3 indicators; every indicator measures one or more of its targets (rating and grade apply to all of them); targets without an indicator count with rating 0.33 and grade J. */
window.TILLAMOOK_EXAMPLE = {
 "alts": [
  {
   "name": "Flood-Resilient Local Access",
   "code": "FRLA",
   "description": "Raise the flood-prone road segment, upgrade culverts and tide gates, reinforce the levee",
   "X": [
    {
     "target": "County Agencies"
    },
    {
     "target": "Rural Resident Neighbors"
    },
    {
     "target": "Commuters"
    }
   ],
   "Y": [
    {
     "target": "Transporters of People"
    },
    {
     "target": "Transporters of Goods"
    },
    {
     "target": "Residential Property Owners"
    }
   ],
   "Z": [
    {
     "target": "Flooding"
    },
    {
     "target": "Water Movement"
    },
    {
     "target": "Water Quality"
    }
   ],
   "inds": [
    {
     "targets": [
      "Flooding"
     ],
     "indicator": "Flood zone of the road segment",
     "source": "FEMA National Flood Hazard Layer",
     "rating": 1,
     "grade": "E"
    },
    {
     "targets": [
      "Water Movement"
     ],
     "indicator": "Extreme high-water levels",
     "source": "NOAA Tides and Currents, Garibaldi station",
     "rating": 0.33,
     "grade": "E"
    },
    {
     "targets": [
      "County Agencies",
      "Rural Resident Neighbors",
      "Commuters"
     ],
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents",
     "rating": 1,
     "grade": "J"
    }
   ]
  },
  {
   "name": "Biodiversity-focused Tidal Wetland Restoration",
   "code": "BWR",
   "description": "Breach the levees, widen tidal passages, abandon the road segment",
   "X": [
    {
     "target": "TEP & Partners"
    },
    {
     "target": "NCLC Site Landowners"
    },
    {
     "target": "Funders"
    }
   ],
   "Y": [
    {
     "target": "People Who Care"
    },
    {
     "target": "Researchers"
    },
    {
     "target": "Anglers"
    }
   ],
   "Z": [
    {
     "target": "Edible Fauna"
    },
    {
     "target": "Ecological Condition"
    },
    {
     "target": "Fauna Community"
    }
   ],
   "inds": [
    {
     "targets": [
      "Anglers"
     ],
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "EPA EnviroAtlas Eco-Health Relationship Browser",
     "rating": 0.67,
     "grade": "J"
    },
    {
     "targets": [
      "TEP & Partners",
      "NCLC Site Landowners"
     ],
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents",
     "rating": 1,
     "grade": "J"
    },
    {
     "targets": [
      "Edible Fauna",
      "Ecological Condition",
      "Fauna Community"
     ],
     "indicator": "Wetland types and acres",
     "source": "USFWS National Wetlands Inventory",
     "rating": 1,
     "grade": "E"
    }
   ]
  },
  {
   "name": "Education and Recreation Hybrid Restoration",
   "code": "E&RH",
   "description": "Partial tidal reconnection, raised road edge, trail, viewing platform, outdoor classroom",
   "X": [
    {
     "target": "TEP & Partners"
    },
    {
     "target": "Tillamook Shooters Association"
    },
    {
     "target": "County Agencies"
    }
   ],
   "Y": [
    {
     "target": "Students and Educators"
    },
    {
     "target": "Experiencers / Viewers"
    },
    {
     "target": "People Who Care"
    }
   ],
   "Z": [
    {
     "target": "Viewscapes"
    },
    {
     "target": "Open Space"
    },
    {
     "target": "Flooding"
    }
   ],
   "inds": [
    {
     "targets": [
      "Viewscapes"
     ],
     "indicator": "Nearby public access points",
     "source": "Oregon State Parks / county trail data",
     "rating": 1,
     "grade": "A"
    },
    {
     "targets": [
      "Open Space"
     ],
     "indicator": "Elevation for the platform and trail",
     "source": "USGS National Map",
     "rating": 0.67,
     "grade": "A"
    },
    {
     "targets": [
      "Students and Educators",
      "Experiencers / Viewers"
     ],
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "Oregon State Parks / county trail data",
     "rating": 1,
     "grade": "J"
    }
   ]
  }
 ],
 "ahp": [
  [
   0.5,
   0.3333333333333333,
   2,
   0.5,
   2,
   3
  ],
  [
   1,
   0.5,
   3,
   0.3333333333333333,
   1,
   2
  ]
 ]
};
