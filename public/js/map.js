mapboxgl.accessToken= mapToken;
const map = new mapboxgl.Map({
    container:"map",
    style:"mapbox://styles/mapbox/streets-v12",
    centre:[77.209,28.618],
    zoom:8,
})
console.log(coordinates);

const marker=new mapboxgl.Marker({color:'red'})
.setLngLat(coordinates)
.addTo(map);