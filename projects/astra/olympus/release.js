// Release metadata is separate from the Astra package and save-format versions.
import metadata from '../package.json' with {type:'json'}
export const version=metadata.olympus.version
export function stamp(template){
 if(!/^\d+\.\d+\.\d+$/.test(version)||!template.includes('__OLYMPUS_VERSION__'))
  throw Error('运行版本或模板标记缺失')
 return template.replaceAll('__OLYMPUS_VERSION__',version)
}
