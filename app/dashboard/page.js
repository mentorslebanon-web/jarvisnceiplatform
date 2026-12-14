import {redirect} from 'next/navigation';
import Console from '../../components/Console';
import {currentUser} from '../../lib/server';
import catalog from '../../data/catalog.json';import presets from '../../data/presets.json';
import targets from '../../data/targets.json';import cli from '../../data/cli.json';import engines from '../../data/engines.json';import extras from '../../data/extras.json';
export const dynamic='force-dynamic';
export const metadata={title:'Console — NceiLebanon'};
export default async function Page(){
  const user=await currentUser().catch(()=>null);if(!user)redirect('/login');
  return <Console user={{name:user.name,role:user.role,topics:user.topics}} data={{catalog,presets,targets,cli,engines,extras}} model={process.env.LLM_MODEL||''} ready={!!process.env.LLM_BASE_URL}/>;}
