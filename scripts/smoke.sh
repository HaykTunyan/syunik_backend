#!/usr/bin/env bash
BASE="${BASE:-http://localhost:3333}"
ok=0; bad=0

report() {
  if [ "$2" -eq 0 ]; then echo "PASS  $1"; ok=$((ok+1));
  else echo "FAIL  $1  ($3)"; bad=$((bad+1)); fi
}

status() { # name method path expected [json]
  local code
  if [ -n "$5" ]; then
    code=$(curl -s -o /dev/null -w "%{http_code}" -X "$2" -H "Content-Type: application/json" -d "$5" "$BASE$3")
  else
    code=$(curl -s -o /dev/null -w "%{http_code}" -X "$2" "$BASE$3")
  fi
  [ "$code" = "$4" ]; report "$1" $? "got $code, expected $4"
}

value() { # path js-expression
  curl -s "$BASE$1" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{const j=JSON.parse(d);console.log($2)}catch(e){console.log('error')}})"
}

equals() { # name path expr expected
  local got; got=$(value "$2" "$3")
  [ "$got" = "$4" ]; report "$1" $? "got $got, expected $4"
}

atleast() { # name path expr minimum
  local got; got=$(value "$2" "$3")
  [ "$got" != "error" ] && [ "$got" -ge "$4" ] 2>/dev/null; report "$1" $? "got $got, expected at least $4"
}

echo "== Status codes =="
status "cities list"          GET /cities 200
status "cities list (hy)"     GET "/cities?lang=hy" 200
status "city detail"          GET /cities/kapan 200
status "city not found"       GET /cities/nope 404
status "unknown query param"  GET "/cities?foo=1" 400
status "places list"          GET "/places?mostVisited=true" 200
status "bad category"         GET "/places?category=BAD" 400
status "place detail"         GET /places/tatev-monastery 200
status "place not found"      GET /places/nope 404
status "map markers"          GET /map/markers 200
status "history"              GET /history 200
status "road"                 GET /road 200
status "road (hy)"            GET "/road?lang=hy" 200
status "road unknown param"   GET "/road?foo=1" 400
status "public settings"      GET /settings/public 200
status "stats"                GET /stats 200
status "docs (swagger)"       GET /docs 200
status "contact invalid"      POST /contact 400 '{"name":"A","email":"bad","message":"short"}'
status "contact honeypot"     POST /contact 201 '{"name":"Bot","email":"bot@example.com","message":"Spam message here","website":"x"}'
status "curated trips list"   GET /trips/curated 200
status "curated trips (goris)" GET "/trips/curated?city=goris" 200
status "curated trip detail"  GET /trips/curated/vorotan-gorge-and-tatev 200
status "curated trip not found" GET /trips/curated/nope 404
status "generate trip plan"   POST /trips/generate 201 '{"timeAvailable":"HALF_DAY","interests":["NATURE","HISTORY"],"startingPoint":{"citySlug":"goris"}}'
status "generate trip invalid" POST /trips/generate 400 '{"timeAvailable":"INVALID","interests":["NATURE"]}'
status "save trip"            POST /trips/save 201 '{"title":"My Test Trip","timeAvailable":"1_DAY","interests":["NATURE"],"startName":"Goris","totalDistanceKm":45.2,"estimatedDurationMin":240,"itinerary":{"days":[]}}'
status "restaurants list"     GET /restaurants 200
status "restaurants (hy)"     GET "/restaurants?lang=hy" 200
status "restaurants (meghri)" GET "/restaurants?city=meghri" 200
status "restaurants (qajaran)" GET "/restaurants?city=qajaran" 200
status "restaurants (cuisine)" GET "/restaurants?cuisine=armenian" 200
status "restaurants (featured)" GET "/restaurants?featured=true" 200
status "restaurants (search)" GET "/restaurants?search=khorovats" 200
status "restaurants (minRating)" GET "/restaurants?minRating=4" 200
status "restaurants (nearby m)" GET "/restaurants?lat=38.902&lng=46.244&radius=5000" 200
status "restaurants (paged)"  GET "/restaurants?page=1&limit=20" 200
status "restaurants markers"  GET /restaurants/markers 200
status "restaurants nearby"   GET "/restaurants/nearby?place=tatev-monastery" 200
status "restaurants filters"  GET /restaurants/filters 200
status "restaurants recommend" GET "/restaurants/recommend?city=goris&dietary=vegetarian" 200
status "restaurant detail"    GET /restaurants/takri-goris 200
status "restaurant not found" GET /restaurants/nope 404
status "restaurant bad query" GET "/restaurants?foo=1" 400
status "restaurants admin auth" GET /admin/restaurants 401
status "hotels list"          GET /hotels 200
status "hotels (hy)"          GET "/hotels?lang=hy" 200
status "hotels (kapan)"       GET "/hotels?city=kapan" 200
status "hotels (goris)"       GET "/hotels?city=goris" 200
status "hotels (guesthouse)"  GET "/hotels?propertyType=GUESTHOUSE" 200
status "hotels (minScore)"    GET "/hotels?minScore=9" 200
status "hotels (maxPrice)"    GET "/hotels?maxPrice=60" 200
status "hotels (search)"      GET "/hotels?search=sauna" 200
status "hotels (nearby m)"    GET "/hotels?lat=38.902&lng=46.244&radius=5000" 200
status "hotels (paged)"       GET "/hotels?page=1&limit=20" 200
status "hotels markers"       GET /hotels/markers 200
status "hotels nearby"        GET "/hotels/nearby?place=tatev-monastery" 200
status "hotels filters"       GET /hotels/filters 200
status "hotels recommend"     GET "/hotels/recommend?city=kapan&amenity=sauna" 200
status "hotel detail"         GET /hotels/syunik-hotel-kapan 200
status "hotel not found"      GET /hotels/nope 404
status "hotel bad query"      GET "/hotels?foo=1" 400
status "hotels admin auth"    GET /admin/hotels 401
status "users me unauth"      GET /users/me 401
status "users register bad"   POST /users/register 400 '{"name":"Aram","clientId":"not-a-uuid"}'

echo "== Data =="
equals  "6 cities"                 /cities "j.length" 6
atleast "Kapan has 5 hotels"       /cities/kapan "j.hotels.length" 5
atleast "16+ most visited places"  "/places?mostVisited=true" "j.length" 16
atleast "4+ historical places"     "/places?historical=true" "j.length" 4
equals  "Tatev altitude 1500"      /places/tatev-monastery "j.altitudeM" 1500
atleast "6+ map markers"           /map/markers "j.length" 6
atleast "3+ history sections"      /history "j.sections.length" 3
atleast "3+ heritage cards"        /history "j.heritage.length" 3
atleast "3+ road sections"         /road "j.sections.length" 3
atleast "5+ route stops"           /road "j.route.length" 5
atleast "3+ road tips"             /road "j.tips.length" 3
equals  "settings has email"       /settings/public "j['contact.email']" "syunikdreams@gmail.com"
atleast "4+ curated trips"         /trips/curated "j.length" 4
equals  "Vorotan curated trip"     /trips/curated/vorotan-gorge-and-tatev "j.slug" "vorotan-gorge-and-tatev"
atleast "Vorotan has 4 stops"      /trips/curated/vorotan-gorge-and-tatev "j.stops.length" 4
atleast "6+ restaurants seeded"    /restaurants "j.items.length" 6
equals  "restaurants total >= 8"   /restaurants "j.total >= 8" true
equals  "nearby Meghri 5000m = 1"  "/restaurants?lat=38.902&lng=46.244&radius=5000" "j.items[0].slug" "meghri-pomegranate-orchard"
equals  "Takri restaurant slug"    /restaurants/takri-goris "j.slug" "takri-goris"
equals  "Takri restaurant region"  /restaurants/takri-goris "j.region" "Syunik"
equals  "Takri restaurant street"  /restaurants/takri-goris "j.street" "26 Mashtots St"
equals  "Takri restaurant price"   /restaurants/takri-goris "j.priceRange" '$$'
equals  "Takri restaurant active"  /restaurants/takri-goris "j.isActive" true
atleast "1+ nearby Tatev dining"   "/restaurants/nearby?place=tatev-monastery&radiusKm=15" "j.count" 1
atleast "10+ hotels seeded"        /hotels "j.items.length" 10
equals  "hotels total >= 11"       /hotels "j.total >= 11" true
equals  "Syunik Hotel slug"        /hotels/syunik-hotel-kapan "j.slug" "syunik-hotel-kapan"
equals  "nearby Meghri hotel 5km"  "/hotels?lat=38.902&lng=46.244&radius=5000" "j.items[0].slug" "meghri-garden-guesthouse"
atleast "1+ nearby Tatev stays"    "/hotels/nearby?place=tatev-monastery&radiusKm=15" "j.count" 1

echo "== Traveler flow =="
TRAVELER_UUID=$(node -e "console.log(require('node:crypto').randomUUID())")
REG_JSON=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"name\":\"Smoke Traveler\",\"clientId\":\"$TRAVELER_UUID\"}" "$BASE/users/register")
T_ACCESS=$(printf '%s' "$REG_JSON" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{console.log(JSON.parse(d).accessToken||'')}catch{}})")
T_REFRESH=$(printf '%s' "$REG_JSON" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{console.log(JSON.parse(d).refreshToken||'')}catch{}})")
[ -n "$T_ACCESS" ] && [ -n "$T_REFRESH" ]; report "traveler register tokens" $? "missing tokens"

ME_CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $T_ACCESS" "$BASE/users/me")
[ "$ME_CODE" = "200" ]; report "traveler get me" $? "got $ME_CODE, expected 200"

PREF_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH -H "Authorization: Bearer $T_ACCESS" -H "Content-Type: application/json" -d '{"preferredLang":"hy","preferredPace":"RELAXED","preferredInterests":["NATURE","HISTORY"]}' "$BASE/users/me/preferences")
[ "$PREF_CODE" = "200" ]; report "traveler update preferences" $? "got $PREF_CODE, expected 200"

FAV_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Authorization: Bearer $T_ACCESS" -H "Content-Type: application/json" -d '{"targetType":"PLACE","targetSlug":"tatev-monastery"}' "$BASE/users/me/favorites")
[ "$FAV_CODE" = "201" ]; report "traveler add favorite" $? "got $FAV_CODE, expected 201"

VIS_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Authorization: Bearer $T_ACCESS" -H "Content-Type: application/json" -d '{"placeSlug":"tatev-monastery","rating":5}' "$BASE/users/me/visited")
[ "$VIS_CODE" = "201" ]; report "traveler add visited place" $? "got $VIS_CODE, expected 201"

RV_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Authorization: Bearer $T_ACCESS" -H "Content-Type: application/json" -d '{"targetType":"HOTEL","targetSlug":"syunik-hotel-kapan"}' "$BASE/users/me/recently-viewed")
[ "$RV_CODE" = "201" ]; report "traveler record recently viewed" $? "got $RV_CODE, expected 201"

DEV_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Authorization: Bearer $T_ACCESS" -H "Content-Type: application/json" -d "{\"token\":\"ExponentPushToken[smoke-$TRAVELER_UUID]\",\"platform\":\"ios\"}" "$BASE/users/me/devices")
[ "$DEV_CODE" = "201" ]; report "traveler register push device" $? "got $DEV_CODE, expected 201"

EXP_OK=$(curl -s -H "Authorization: Bearer $T_ACCESS" "$BASE/users/me/export" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{const j=JSON.parse(d);console.log(j.favorites.length>=1 && j.visitedPlaces.length>=1 && j.recentlyViewed.length>=1 && j.pushDevices.length>=1)}catch{console.log('false')}})")
[ "$EXP_OK" = "true" ]; report "traveler data export" $? "export check failed"

REF_JSON=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"refreshToken\":\"$T_REFRESH\"}" "$BASE/users/refresh")
T_ACCESS2=$(printf '%s' "$REF_JSON" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{console.log(JSON.parse(d).accessToken||'')}catch{}})")
[ -n "$T_ACCESS2" ]; report "traveler refresh token" $? "missing refreshed access token"

DEL_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE -H "Authorization: Bearer $T_ACCESS2" "$BASE/users/me")
[ "$DEL_CODE" = "200" ]; report "traveler delete account" $? "got $DEL_CODE, expected 200"

AFTER_DEL=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $T_ACCESS2" "$BASE/users/me")
[ "$AFTER_DEL" = "401" ]; report "traveler deleted token rejected" $? "got $AFTER_DEL, expected 401"

echo
echo "Passed: $ok   Failed: $bad"
[ "$bad" -eq 0 ]
