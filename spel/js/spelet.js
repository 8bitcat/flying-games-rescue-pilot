// Det delade läget: basen, vyerna och de funktioner som skärmarna ropar på. start.js fyller i det.
const MAXTID = 999;   // dagens larm: stjärnor först, sedan snabbast. Poängen skickas till topplistan
export const G = { bas: null, hem: null, lage: 'start', nyttAlbum: 0, skickar: null, erbjPass: false, poang: (d) => (d.st ? d.st * 1000 + Math.max(0, MAXTID - Math.floor(d.tid)) : 0) };
