# Natural Earth

Public-domain world map data at 1:10m and 1:50m scale.
<https://www.naturalearthdata.com/>

* Repository: <https://github.com/nvkelso/natural-earth-vector>, files
  from `geojson/` at the commit in `source.json`
* Licence: public domain (`LICENSE.md`)

## What we use

| File | Used for |
| ---- | -------- |
| `ne_50m_land` | the land mask; every division is cut to the coastline |
| `ne_50m_rivers_lake_centerlines` | rivers (physical) |
| `ne_10m_geography_regions_polys` | named physical regions (physical) |
| `ne_10m_admin_0_countries` | modern states; building blocks for nations |
| `ne_10m_admin_0_disputed_areas` | disputed areas (modern) |
| `ne_10m_admin_1_states_provinces` | building blocks for nations (cultural) |

Natural Earth draws borders as they are controlled on the ground (Crimea
inside Russia, for example), not as the UN defines them.
