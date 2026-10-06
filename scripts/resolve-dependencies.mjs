const specs = [["vite","7."],["vitest","3."],["eslint","9."],["@eslint/js","9."],["typescript-eslint","8."],["typescript","5."],["@playwright/test","1."],["concurrently","9."],["@types/node","22."],["@types/react","19."],["@types/react-dom","19."],["@tailwindcss/vite","4."],["tailwindcss","4."],["@vitejs/plugin-react","5."],["react","19."],["react-dom","19."],["react-router-dom","7."],["express","5."],["cors","2."],["dotenv","16."],["helmet","8."],["mongoose","8."],["zod","3."],["@types/express","5."],["@types/cors","2."],["@types/supertest","6."],["supertest","7."],["tsx","4."]];
const entries = await Promise.all(specs.map(async ([name,prefix]) => {
  const response = await fetch('https://registry.npmjs.org/' + encodeURIComponent(name));
  if (!response.ok) throw new Error('Registry lookup failed: ' + name);
  const data = await response.json();
  const stable = Object.keys(data.versions).filter(v=>v.startsWith(prefix)&&/^\d+\.\d+\.\d+$/.test(v)).sort((a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]});
  const version = stable.at(-1);
  const selected = data.versions[version];
  return {name,version,latest:data['dist-tags'].latest,engines:selected.engines,peers:selected.peerDependencies};
}));
console.log('PIXEL_METADATA_START');
console.log(JSON.stringify(entries));
console.log('PIXEL_METADATA_END');
