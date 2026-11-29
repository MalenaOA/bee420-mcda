/* Tillamook example for the class activity: the three alternatives of Lecture 18 (FRLA, BWR, E&RH) and two example AHP members. Evidence grades: A = area accounting, E = published evidence of the effect, J = team judgment. */
window.TILLAMOOK_EXAMPLE = {
 "alts": [
  {
   "name": "Flood-Resilient Local Access",
   "code": "FRLA",
   "description": "Raise the flood-prone road segment, upgrade culverts and tide gates, reinforce the levee",
   "eff_env": "Keeps the Burton-Fraser Road open at high tides and reduces flooding of the road corridor; tide gates slow tidal exchange in the lower marsh.",
   "eff_eco": "Construction cost of the raised road, culverts and levee; avoids road closures and emergency costs for the county and commuters.",
   "eff_soc": "Safer access and evacuation for neighbors, commuters and freight; supports county agencies.",
   "X": [
    {
     "target": "County Agencies",
     "rating": 1,
     "grade": "J",
     "evidence": "Road access and evacuation for the county",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    },
    {
     "target": "Rural Resident Neighbors",
     "rating": 1,
     "grade": "J",
     "evidence": "Raised road protects neighbors' access",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    },
    {
     "target": "Commuters",
     "rating": 1,
     "grade": "J",
     "evidence": "Daily commute on Burton-Fraser Road",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    }
   ],
   "Y": [
    {
     "target": "Transporters of People",
     "rating": 1,
     "grade": "A",
     "evidence": "Road segment open during high tides",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "FEMA National Flood Hazard Layer"
    },
    {
     "target": "Transporters of Goods",
     "rating": 1,
     "grade": "A",
     "evidence": "Freight route kept open",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "NOAA Tides and Currents, Garibaldi station"
    },
    {
     "target": "Residential Property Owners",
     "rating": 0.67,
     "grade": "J",
     "evidence": "Fewer flooded driveways next to the road",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "EPA How's My Waterway"
    }
   ],
   "Z": [
    {
     "target": "Flooding",
     "rating": 1,
     "grade": "E",
     "evidence": "Raised road above FEMA flood zone (NFHL)",
     "indicator": "Flood zone of the road segment",
     "source": "FEMA National Flood Hazard Layer"
    },
    {
     "target": "Water Movement",
     "rating": 0.33,
     "grade": "E",
     "evidence": "Tide gates limit tidal exchange (NOAA tide levels)",
     "indicator": "Extreme high-water levels",
     "source": "NOAA Tides and Currents, Garibaldi station"
    },
    {
     "target": "Water Quality",
     "rating": 0.33,
     "grade": "E",
     "evidence": "Limited filtering behind the levee (How's My Waterway listing)",
     "indicator": "Impairments of the Tillamook River",
     "source": "EPA How's My Waterway"
    }
   ],
   "opendata": "EPA How's My Waterway; FEMA National Flood Hazard Layer; NOAA Tides and Currents, Garibaldi station"
  },
  {
   "name": "Biodiversity-focused Tidal Wetland Restoration",
   "code": "BWR",
   "description": "Breach the levees, widen tidal passages, abandon the road segment",
   "eff_env": "Reconnects tidal channels and restores wetland habitat for salmon and other fauna.",
   "eff_eco": "Funding from partners and grants; possible loss of some grazing or road access near the site.",
   "eff_soc": "Research, stewardship and angling opportunities for people who care about the wetland.",
   "X": [
    {
     "target": "TEP & Partners",
     "rating": 1,
     "grade": "J",
     "evidence": "Restoration partners lead the project",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    },
    {
     "target": "NCLC Site Landowners",
     "rating": 1,
     "grade": "J",
     "evidence": "Site landowner conservation goal",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    },
    {
     "target": "Funders",
     "rating": 0.67,
     "grade": "J",
     "evidence": "Funders support tidal restoration, less road protection",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    }
   ],
   "Y": [
    {
     "target": "People Who Care",
     "rating": 1,
     "grade": "J",
     "evidence": "Full tidal wetland restoration",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "USFWS National Wetlands Inventory"
    },
    {
     "target": "Researchers",
     "rating": 0.67,
     "grade": "J",
     "evidence": "New research site for tidal restoration",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "StreamNet"
    },
    {
     "target": "Anglers",
     "rating": 0.67,
     "grade": "J",
     "evidence": "More salmon rearing habitat; fishing outside the site",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "EPA EnviroAtlas Eco-Health Relationship Browser"
    }
   ],
   "Z": [
    {
     "target": "Edible Fauna",
     "rating": 1,
     "grade": "E",
     "evidence": "Salmon rearing habitat (StreamNet distribution)",
     "indicator": "Wetland types and acres",
     "source": "USFWS National Wetlands Inventory"
    },
    {
     "target": "Ecological Condition",
     "rating": 1,
     "grade": "E",
     "evidence": "Whole 73 acres returns to tidal wetland (NWI)",
     "indicator": "Salmon distribution in the Tillamook River",
     "source": "StreamNet"
    },
    {
     "target": "Fauna Community",
     "rating": 1,
     "grade": "E",
     "evidence": "Wetland fauna community recovers (EnviroAtlas evidence)",
     "indicator": "Wetland and fish habitat evidence",
     "source": "EPA EnviroAtlas Eco-Health Relationship Browser"
    }
   ],
   "opendata": "EPA EnviroAtlas Eco-Health Relationship Browser; StreamNet; USFWS National Wetlands Inventory"
  },
  {
   "name": "Education and Recreation Hybrid Restoration",
   "code": "E&RH",
   "description": "Partial tidal reconnection, raised road edge, trail, viewing platform, outdoor classroom",
   "eff_env": "Partial tidal reconnection with a raised road edge, a trail and a viewing platform; small habitat gain.",
   "eff_eco": "Moderate construction cost; some recreation and education spending; low operating cost.",
   "eff_soc": "Outdoor classroom, trail and viewing platform for students, visitors and the shooters association.",
   "X": [
    {
     "target": "TEP & Partners",
     "rating": 0.67,
     "grade": "J",
     "evidence": "Partners co-lead the education program",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    },
    {
     "target": "Tillamook Shooters Association",
     "rating": 0.67,
     "grade": "J",
     "evidence": "Neighbor land next to the trail",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    },
    {
     "target": "County Agencies",
     "rating": 0.33,
     "grade": "J",
     "evidence": "County keeps part of the road",
     "indicator": "Members or households of the group reached by the alternative (count)",
     "source": "Project partners and county planning documents"
    }
   ],
   "Y": [
    {
     "target": "Students and Educators",
     "rating": 1,
     "grade": "J",
     "evidence": "Outdoor classroom on site",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "Oregon State Parks / county trail data"
    },
    {
     "target": "Experiencers / Viewers",
     "rating": 1,
     "grade": "J",
     "evidence": "Trail and viewing platform",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "USGS National Map"
    },
    {
     "target": "People Who Care",
     "rating": 0.33,
     "grade": "J",
     "evidence": "Partial restoration",
     "indicator": "Use or benefit of this beneficiary (trips, days or visits per year)",
     "source": "FEMA National Flood Hazard Layer"
    }
   ],
   "Z": [
    {
     "target": "Viewscapes",
     "rating": 1,
     "grade": "A",
     "evidence": "Viewing platform over the wetland",
     "indicator": "Nearby public access points",
     "source": "Oregon State Parks / county trail data"
    },
    {
     "target": "Open Space",
     "rating": 0.67,
     "grade": "A",
     "evidence": "Trail opens part of the site",
     "indicator": "Elevation for the platform and trail",
     "source": "USGS National Map"
    },
    {
     "target": "Flooding",
     "rating": 0.33,
     "grade": "E",
     "evidence": "Raised road edge only",
     "indicator": "Flood zone of the road edge",
     "source": "FEMA National Flood Hazard Layer"
    }
   ],
   "opendata": "FEMA National Flood Hazard Layer; Oregon State Parks / county trail data; USGS National Map"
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
