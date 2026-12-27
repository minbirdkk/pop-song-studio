// 기본 연습곡. ko: 뜻, w: [단어, 뜻] 목록, by: 가수
const SONGS=[
{id:'titles',title:'제목으로 몸풀기',artist:'유명 팝송 제목 12개',note:'제목만 제대로 굴려도 연음 감각이 잡혀요. 가수 이름 옆 링크로 원곡을 들어보세요.',lines:[
{en:'Shut up and dance',by:'WALK THE MOON',ko:'입 다물고 춤이나 춰',w:[['shut up','입 다물다']]},
{en:'Let it be',by:'The Beatles',ko:'그대로 두어요, 순리에 맡겨요',w:[['let … be','…을 그대로 두다']]},
{en:'What about us',by:'P!nk',ko:'우리는 어쩌고요?',w:[['what about …','…은 어쩌고?']]},
{en:'Shape of you',by:'Ed Sheeran',ko:'너의 몸매, 너의 모습',w:[['shape','모양, 몸매']]},
{en:"Can't take my eyes off you",by:'Frankie Valli',ko:'당신에게서 눈을 뗄 수 없어요',w:[["take one's eyes off",'…에서 눈을 떼다']]},
{en:'Just the way you are',by:'Bruno Mars',ko:'있는 그대로의 네 모습',w:[['the way you are','있는 그대로의 너']]},
{en:'I want it that way',by:'Backstreet Boys',ko:'난 그렇게 되길 원해',w:[['that way','그런 식으로']]},
{en:"Don't look back in anger",by:'Oasis',ko:'화난 마음으로 돌아보지 마',w:[['look back','뒤돌아보다'],['in anger','화가 나서']]},
{en:'Set fire to the rain',by:'Adele',ko:'비에 불을 지르다',w:[['set fire to','…에 불을 지르다']]},
{en:'Someone like you',by:'Adele',ko:'당신 같은 사람',w:[['like you','당신 같은']]},
{en:'Stand by me',by:'Ben E. King',ko:'내 곁에 있어 줘요',w:[['stand by','곁을 지키다, 편이 되어 주다']]},
{en:'Love on top',by:'Beyoncé',ko:'사랑이 최우선',w:[['on top','맨 위에, 최우선으로']]}]},
{id:'loud',title:'Say It Out Loud',artist:'이 사이트용 창작 가사',note:'요즘 팝에 자주 나오는 소리 변화를 모아 새로 쓴 가사예요. 정해진 멜로디는 없으니 리듬을 타며 읽어 보세요.',lines:[
{en:"I've been up all night, thinking about it",ko:'밤새 깨어서 그 생각만 했어',w:[['be up all night','밤을 새우다']]},
{en:"Every little thing that I didn't say",ko:'내가 말하지 못한 사소한 것들까지 전부',w:[['every little thing','사소한 것 하나하나']]},
{en:'Got a lot of love but I never let it out',ko:'사랑은 넘치는데 한 번도 꺼내 놓지 못했어',w:[['let it out','(감정을) 밖으로 꺼내다']]},
{en:"So I'm going to tell you right away",ko:'그래서 지금 바로 말하려고 해',w:[['right away','지금 바로']]},
{en:'Turn it up, turn it up, let it get into your heart',ko:'소리를 키워, 네 마음속까지 들어가게',w:[['turn it up','소리를 키우다'],['get into','…안으로 들어가다']]},
{en:"Don't you want to dance with me",ko:'나랑 춤추고 싶지 않니?',w:[["Don't you …?",'…하지 않니?']]},
{en:"I could have told you from the very start",ko:'처음부터 너에게 말할 수도 있었는데',w:[['could have p.p.','…할 수도 있었는데 (안 했다)'],['the very start','맨 처음']]},
{en:'This is how it was meant to be',ko:'원래 이렇게 될 운명이었어',w:[['be meant to be','그렇게 될 운명이다']]}]},
{id:'grace',title:'Amazing Grace',artist:'John Newton (전통 찬송)',note:'느린 곡이라 모음을 길게 끄는 연습에 좋아요.',lines:[
{en:'Amazing grace, how sweet the sound',ko:'놀라운 은총, 얼마나 감미로운 소리인가',w:[['grace','은총, 은혜']]},
{en:'That saved a wretch like me',ko:'나처럼 비참한 사람을 구했네',w:[['wretch','비참한 사람']]},
{en:'I once was lost, but now am found',ko:'한때 길을 잃었으나 이제 찾았고',w:[['once','한때'],['lost','길을 잃은']]},
{en:'Was blind, but now I see',ko:'눈이 멀었으나 이제는 보네',w:[['blind','눈이 먼']]},
{en:'Through many dangers, toils, and snares',ko:'수많은 위험과 고난과 덫을 지나',w:[['toil','고생, 고난'],['snare','덫']]},
{en:'I have already come',ko:'나는 여기까지 왔네',w:[['already','이미']]},
{en:'Tis grace hath brought me safe thus far',ko:'지금껏 나를 무사히 이끈 것도 은총이요',w:[['hath','has의 옛말'],['thus far','지금까지']]},
{en:'And grace will lead me home',ko:'집으로 이끌어 줄 것도 은총이리라',w:[['lead','이끌다']]}]},
{id:'danny',title:'Danny Boy',artist:'Frederic Weatherly (1913)',note:'많은 가수가 다시 부른 발라드예요. 단어 끝 L과 R을 부드럽게 굴려 보세요.',lines:[
{en:'Oh, Danny boy, the pipes, the pipes are calling',ko:'오 대니 보이, 백파이프 소리가 부르는구나',w:[['pipes','(백)파이프']]},
{en:'From glen to glen, and down the mountain side',ko:'골짜기에서 골짜기로, 산기슭 아래로',w:[['glen','골짜기'],['mountain side','산기슭']]},
{en:"The summer's gone, and all the roses falling",ko:'여름은 가고 장미는 모두 지는데',w:[['be gone','가 버리다']]},
{en:"It's you, it's you must go and I must bide",ko:'너는 떠나야 하고 나는 남아야 하네',w:[['bide','머무르다, 기다리다 (옛말)']]},
{en:"But come ye back when summer's in the meadow",ko:'하지만 초원에 여름이 오면 돌아오렴',w:[['ye','you의 옛말'],['meadow','초원']]},
{en:"Or when the valley's hushed and white with snow",ko:'아니면 골짜기가 눈으로 고요히 하얘질 때라도',w:[['hushed','고요한'],['valley','골짜기, 계곡']]},
{en:"It's I'll be here in sunshine or in shadow",ko:'햇살 속에도 그늘 속에도 나는 여기 있으리',w:[['shadow','그늘, 그림자']]},
{en:'Oh, Danny boy, oh Danny boy, I love you so',ko:'오 대니 보이, 너를 정말 사랑한단다',w:[['so','정말로, 무척']]}]}]
if(typeof module!=='undefined')module.exports=SONGS
