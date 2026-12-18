// Node.js 20+. Run from repository root. No remote writes without --publish.
// Use a full clone. Publishing requires gh auth login and git push access to origin.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

const repo='Jl7paco/DateCalculator_Android'
const publish=process.argv.includes('--publish')
const rows=`
1.0|1|fc10bf829c59522dfbb098607c29315338e0c3b8|09f5d1a:DateCalculator-v1.0.apk|a48d9eb5026a6662ee97f3c8bc10df394c0a895c1410cd7d7e5d4bc99f9f1ae4|日期计算器早期安装包。此版本仅存安装包和项目简介，未找到对应的完整源码。
1.1|2|bd3276c1548d80756ec7ab47ad69df770ee2f425|09f5d1a:DateCalculator-v1.1.apk|a668826317e271b4b3c2a8a1335b717f072c1a759ed819ba96c4e450a3175f56|新增工作日推算、农历转换和倒数日，采用新拟物界面。
1.2|3|87bee0880375c82ba5c63603672fe94e7ecc2115|87bee08:DateCalculator-v1.2.apk|269c917b93c9c53e08c2636668f573a78985d14cd1b14cd4106318e0e7461d84|支持自定义倒数日，可用闹钟或日历设置提醒。
1.2.1|4|fa5526061733dbc575500b0566e2902bfcc4fa3d|fa55260:DateCalculator-v1.2.1.apk|8d840b3193d0f72cb5baf5a0d473d9fc68f9712a2c618d73cdbc4a4040bff696|扩展到 13 个节假日地区，改进多语言显示和 TalkBack 支持。
1.3.0|5|3bd0991fa48480b9cd5d30fa025828317422835c|3bd0991:DateCalculator-v1.3.0.apk|df12b6947120c0bdbc85b74db7cd8153c077709e87929f8ad9b24451193c13e1|节假日地区增至 19 个，新增股市模式，可保留地区和休息日设置。
2.0.0|6|0e8edcd83d6d70f1bf94a3af467b131d1e5d2457|0e8edcd:DateCalculator-v2.0.0.apk|60abd454bcceaa26995cdc18447ab63009c2e2dafee67e3debdfaa9687060a32|支持多段日期加减、时间轴展示和反向区间拆分。
2.1.0|7|f6be397586f1c0bfc57d1f4770072262263edde6|f6be397:DateCalculator-v2.1.0.apk|fb6a847610da80e5ea9f812a406b80ccd28c0e799272c5e712b1704d9d7df52a|新增黄历宜忌，优化多段计算卡片和历史记录详情。
3.0.0|8|2e898dea6583ddeb32213574cb3cd83b4b68acaa|a3aecf0:DateCalculator-v2.0.0.apk|d6d155af931ca0a8c4144609c25aed00d9d12fe0e0e3c0e73e7bd8f550c6e6c2|新增首页、年龄计算和实时天气。
3.0.1|301|a3aecf08e02094945753feec07721487378c950a|a3aecf0:DateCalculator-v3.0.1.apk|a49c165b62536f94e8c8ed2ec42f80acca3b8b32d7a6c886f4a028dff58f588a|新增重要纪念日和 GPS 打卡，支持拖动调整计算阶段顺序。
3.0.2|302|15d656d339cd72fa6878c35dd684f445945897b4|15d656d:DateCalculator-v3.0.2.apk|d96e29ca7cc956ee86442f2f13b213bbd0fc6fd6f5562c834ea91e30e5d556c1|桌面小组件支持直接计算和一键打卡，改进多语言显示。
3.0.3|303|ac4c440e504a94150427e71d7d936477697b36d0|-|-|调整 Android 版本代码至 303，解决 Google Play 版本号冲突。仅提供源码，未找到可核验的对应 APK。
3.0.4|304|5c0ffdd8a25bcffa50548438ab1b6583f71d0f1c|5c0ffdd:DateCalculator-v3.0.4-Signed.apk|76b127c464f5637bc34b27764188cf0dddd096ef2551668a37f9e1863384471f|支持区县天气和农历年龄计算，改进深色模式下的文字对比度。
3.0.5|305|df67302c2911e61c20743c87dd2b3ced3f5ebf02|df67302:DateCalculator-v3.0.5-R8-Optimized.apk|0dfa32e36b82c83066bacaf3d5316103ea8ff9b70bfd5f896d27d0a935455fbe|优化排期时间轴、大小周设置和桌面小组件显示。
3.0.6|306|8b20af629db1838c8c1f175cf402f50ed400cfdb|8b20af6:DateCalculator-v3.0.6-Signed.apk|2061f2516b8c6cf3cd6931877ea1e4b51837ea3673a1e2952955dd3545617e41|新增降水概率和天气自动刷新，改进首次定位和城市记忆。
3.0.7|307|358dea7dec919fb797dcbdd3d230a67ac6023e06|358dea7:DateCalculator-v3.0.7-Signed.apk|7e9e2197754ea00f571ce285ef9bd23a12167600a108b7ae5ea02e373e0979a4|新增打卡水印相机，支持照片和视频预览。时间计算器支持月份和混合运算。
3.0.8|308|f0bacc85abe5afa1ea641995cda9066314f65c9b|f0bacc8:DateCalculator-v3.0.8-Signed.apk|0a885a3c35e37d250fb9941b84b790c0fc82e4e231822082e580b183f7efacf3|简化顶部导航，修订多语言界面文案。
3.0.9|309|8530de436e8ab359af369013a019a1954e83e8e1|8530de4:DateCalculator-v3.0.9-Signed.apk|92edf91812d8ce905d6845aa1950969952d720ba8034388bafd78c2277afcf44|改进多段计算拖动排序，减少卡片跳动和回弹。
3.1.0|310|b487b8f4632516e4ccba3625086e79c70d37ed70|b487b8f:DateCalculator-v3.1.0-Signed.apk|2f8dc3de9651d0f077f17826193f309647942a8ca5f697e687dc1ee1be84c945|修正横屏照片的水印方向，支持将照片和视频保存到系统相册。
1.0.0.0|1000|0614e4db2c605bb1aa0906d0c9b1be3add484ac0|0614e4d:DateCalculator-v1.0.0.0-Signed.apk|36503a49eeaf4523aa941ca83ed35479f31fbea66553d62d85c64c1eb7015a57|优化首页加载和页面切换。沿用新的四段版本号，接续 3.1.0。
1.0.0.1|1001|154782a22ec3c8d4633cf956330b5397cbd026ea|154782a:DateCalculator-v1.0.0.1-Signed.apk|8364a522b73889a18f8e5a786d8ba035d7cfb8fe301f5479dde9e507aee91296|移除读取图片和视频的广泛媒体权限。
1.0.0.2|1002|adf35542b15b46065f4b165b43730f7c52c8fda2|adf3554:DateCalculator-v1.0.0.2-Signed.apk|3e63075ad62b891c30a17af7d6a424bdc0ebbd01ef0bc6e1848d83677c2faaad|更新中国节假日与调休数据，支持在线同步其他地区的公共假日。
1.0.0.3|1003|693a1934eee82a15bd43bb78326e5bf5685bcde2|693a193:DateCalculator-v1.0.0.3-Signed.apk|ce41d3d14ed92ad436cae4440260e0e855479a60d4b7c16bf42a48a1b4522e45|支持手动搜索城市并匹配全球城市数据库，优化不同地区的节假日同步提示。
`.trim().split('\n').map(line=>line.split('|'))
const dir=mkdtempSync(join(tmpdir(),'date-releases-'))
const env={...process.env,GIT_INDEX_FILE:join(dir,'index'),GIT_AUTHOR_NAME:'DateCalculator',GIT_COMMITTER_NAME:'DateCalculator',GIT_AUTHOR_EMAIL:'noreply@github.com',GIT_COMMITTER_EMAIL:'noreply@github.com'}
function run(bin,args,input){
  return execFileSync(bin,args,{env,input,maxBuffer:100*1024*1024})
}
const git=(...args)=>run('git',args).toString().trim()
const gh=(...args)=>run('gh',[...args,'--repo',repo]).toString().trim()
const plan=[]
try {
  if(!publish){
    env.GIT_ALTERNATE_OBJECT_DIRECTORIES=resolve(git('rev-parse','--git-path','objects'))
    env.GIT_OBJECT_DIRECTORY=dir
  }
  let parent,previous
  for(const [version,code,sha,asset,digest,note] of rows){
    const tag='v'+version
    const date=git('show','-s','--format=%cI',sha)
    env.GIT_AUTHOR_DATE=env.GIT_COMMITTER_DATE=date
    git('read-tree','--empty')
    const files=run('git',['ls-tree','-rz',sha,'--','README.md','LICENSE','app/src','app/build.gradle.kts','app/proguard-rules.pro','gradle','gradle.properties','gradlew','gradlew.bat','settings.gradle.kts','build.gradle.kts'])
    if(!files.length || /\.(jks|p12|keystore|pem|apk|aab|key)\x00|\b(?:local|keystore)\.properties\x00|160000 commit |120000 blob /i.test(files.toString()))throw Error(tag+' unexpected source tree')
    run('git',['update-index','-z','--index-info'],files)
    const tree=git('write-tree')
    const commit=git('commit-tree',tree,...(parent?['-p',parent]:[]),'-m','DateCalculator '+tag+' (source snapshot '+sha.slice(0,7)+')')
    const assets=[]
    if(asset!=='-'){
      const bytes=run('git',['cat-file','blob',asset])
      if(createHash('sha256').update(bytes).digest('hex')!==digest)throw Error(tag+' checksum mismatch')
      const path=join(dir,'DateCalculator-'+tag+'.apk')
      writeFileSync(path,bytes)
      assets.push(path)
    }
    const notes=[note,'原始提交日期 '+date.slice(0,10)+' · Android versionCode '+code]
    if(+code<=302)notes.push('早期签名版本，与 3.0.4 起的安装包签名不同，无法直接相互覆盖安装。')
    if(+code===304)notes.push('签名证书已变更，无法直接覆盖早期签名版本。请先备份数据。')
    if(previous)notes.push('**Full Changelog** · ['+previous+'...'+tag+'](https://github.com/'+repo+'/compare/'+previous+'...'+tag+')')
    const body=join(dir,tag+'.md')
    writeFileSync(body,notes.join('\n\n'))
    plan.push({tag,commit,body,assets,version})
    console.log(tag,commit.slice(0,8),assets.length?'APK checksum verified':'source only')
    parent=commit
    previous=tag
  }
  if(publish){
    if(!/^(https:\/\/github\.com\/|git@github\.com:)Jl7paco\/DateCalculator_Android(\.git)?$/i.test(git('remote','get-url','--push','--all','origin')))throw Error('Check origin')
    const existing=JSON.parse(gh('release','list','--limit','1000','--json','tagName,isDraft'))
    const refs=new Map(git('ls-remote','--tags','origin').split('\n').map(line=>line.split('\t').reverse()))
    for(const {tag,commit} of plan){
      const remote=refs.get('refs/tags/'+tag)
      if((remote && remote!==commit)||existing.some(r=>r.tagName===tag&&(r.isDraft||!remote)))throw Error('Inspect existing '+tag)
    }
    for(const {tag,commit,assets,body,version} of plan){
      if(existing.some(r=>r.tagName===tag))continue
      if(!refs.has('refs/tags/'+tag))git('push','origin',commit+':refs/tags/'+tag)
      console.log(gh('release','create',tag,'--verify-tag','--title','版本 '+version,'--notes-file',body,'--latest='+(tag===previous),...assets))
    }
  }
} finally {rmSync(dir,{recursive:true,force:true})}
