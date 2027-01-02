# Ready-made confessions: first-person statements written for WordAbide, each resting on one KJV passage.
# Run: python3 tools/confess_src.py  -> writes data/confess.json and prints each line beside its verse for checking.
import json,os,re,sys
S='''
# Healing and health | healing heal healed health sick sickness disease pain illness body well whole strength stripes infirmity
Surely Jesus has borne my griefs and carried my sorrows. | Isaiah 53:4
He was wounded for my transgressions, and with his stripes I am healed. | Isaiah 53:5
Jesus himself took my infirmities and bore my sicknesses. | Matthew 8:17
By his stripes I was healed. | 1 Peter 2:24
The Lord forgives all my iniquities and heals all my diseases. | Psalm 103:3
He sent his word and healed me, and delivered me from my destructions. | Psalm 107:20
The Spirit of him that raised up Jesus from the dead dwells in me, and he quickens my mortal body. | Romans 8:11
I attend to God's words. They are life to me, and health to all my flesh. | Proverbs 4:20-22
I shall not die, but live, and declare the works of the Lord. | Psalm 118:17
The Lord is the Lord that healeth me. | Exodus 15:26
# Who I am in Christ | identity who i am in christ in him new creation righteousness self worth i am more than this chosen accepted
I am in Christ, and I am a new creature. Old things are passed away; all things are become new. | 2 Corinthians 5:17
I am the righteousness of God in Christ. | 2 Corinthians 5:21
I am God's workmanship, created in Christ Jesus unto good works. | Ephesians 2:10
I am accepted in the beloved. | Ephesians 1:6
I am chosen, royal, holy and God's own, called out of darkness into his marvellous light. | 1 Peter 2:9
I am complete in him, who is the head of all principality and power. | Colossians 2:10
I am a child of God, an heir of God and a joint-heir with Christ. | Romans 8:16-17
I am crucified with Christ: nevertheless I live; yet not I, but Christ lives in me. | Galatians 2:20
There is no condemnation for me, because I am in Christ Jesus. | Romans 8:1
God has raised me up together with Christ, and made me sit in heavenly places in Christ Jesus. | Ephesians 2:6
# Righteousness | righteousness righteous justified right standing guilt condemnation
I am justified by faith, and I have peace with God through my Lord Jesus Christ. | Romans 5:1
I have received abundance of grace and the gift of righteousness, and I reign in life by Jesus Christ. | Romans 5:17
Christ was made sin for me, that I might be made the righteousness of God in him. | 2 Corinthians 5:21
Christ Jesus is made unto me wisdom, and righteousness, and sanctification, and redemption. | 1 Corinthians 1:30
Nobody can lay anything to my charge. It is God that justifies me. | Romans 8:33
I am justified freely by his grace, through the redemption that is in Christ Jesus. | Romans 3:24
My path is as the shining light, that shines more and more unto the perfect day. | Proverbs 4:18
# Faith | faith believe believing trust doubt unbelief confidence mountain moving
I walk by faith, not by sight. | 2 Corinthians 5:7
I am the just, and I live by faith. | Romans 1:17
Faith comes to me by hearing, and hearing by the word of God. | Romans 10:17
I have faith in God. I speak to the mountain, I do not doubt in my heart, and I have what I say. | Mark 11:22-23
When I pray, I believe that I receive, and I shall have what I desire. | Mark 11:24
I am born of God, and I overcome the world. This is the victory: my faith. | 1 John 5:4
All things are possible to me, because I believe. | Mark 9:23
I hold fast the profession of my faith without wavering, for he is faithful that promised. | Hebrews 10:23
# Provision and prosperity | provision prosperity prosper finance finances money wealth need needs supply abundance lack bills debt increase
My God supplies all my need according to his riches in glory by Christ Jesus. | Philippians 4:19
The Lord is my shepherd; I shall not want. | Psalm 23:1
Jesus was rich, yet for my sake he became poor, that I through his poverty might be rich. | 2 Corinthians 8:9
God is able to make all grace abound toward me. I have all sufficiency in all things, and I abound to every good work. | 2 Corinthians 9:8
The Lord my God gives me power to get wealth. | Deuteronomy 8:18
I am like a tree planted by the rivers of water. Whatever I do shall prosper. | Psalm 1:3
I seek first the kingdom of God and his righteousness, and all these things are added to me. | Matthew 6:33
The blessing of the Lord makes me rich, and he adds no sorrow with it. | Proverbs 10:22
I give, and it is given to me: good measure, pressed down, shaken together, and running over. | Luke 6:38
I seek the Lord, and I shall not want any good thing. | Psalm 34:10
# Favour | favour favor favoured open doors acceptance goodwill
The Lord blesses me, and with favour he compasses me as with a shield. | Psalm 5:12
The Lord gives me grace and glory. No good thing will he withhold from me as I walk uprightly. | Psalm 84:11
Surely goodness and mercy shall follow me all the days of my life. | Psalm 23:6
I find favour and good understanding in the sight of God and man. | Proverbs 3:4
His favour is life to me. Weeping may endure for a night, but my joy comes in the morning. | Psalm 30:5
God has set before me an open door, and no man can shut it. | Revelation 3:8
The beauty of the Lord my God is upon me, and he establishes the work of my hands. | Psalm 90:17
# Peace of mind | peace anxiety anxious worry stress calm rest mind troubled fearful thoughts
Jesus has given me his peace. I do not let my heart be troubled, neither do I let it be afraid. | John 14:27
The peace of God, which passes all understanding, keeps my heart and mind through Christ Jesus. | Philippians 4:7
God keeps me in perfect peace, because my mind is stayed on him and I trust in him. | Isaiah 26:3
I cast all my care upon him, for he cares for me. | 1 Peter 5:7
I am anxious about nothing. In everything, by prayer with thanksgiving, I make my requests known to God. | Philippians 4:6
I let the peace of God rule in my heart, and I am thankful. | Colossians 3:15
I come to Jesus, and he gives me rest. | Matthew 11:28
I am of good cheer, for Jesus has overcome the world. | John 16:33
# Freedom from fear | fear afraid courage bold boldness brave terror
God has not given me the spirit of fear, but of power, and of love, and of a sound mind. | 2 Timothy 1:7
The Lord is my light and my salvation. Whom shall I fear? | Psalm 27:1
The Lord is the strength of my life. Of whom shall I be afraid? | Psalm 27:1
I fear not, for God is with me. He strengthens me, he helps me, and he upholds me. | Isaiah 41:10
I am strong and of a good courage, for the Lord my God is with me wherever I go. | Joshua 1:9
The Lord is my helper, and I will not fear what man shall do to me. | Hebrews 13:6
Though I walk through the valley of the shadow of death, I will fear no evil, for God is with me. | Psalm 23:4
I am righteous in Christ, and I am bold as a lion. | Proverbs 28:1
# Protection | protection safety safe danger travel evil angels shield psalm 91 cover keep
I dwell in the secret place of the most High, and I abide under the shadow of the Almighty. | Psalm 91:1
The Lord is my refuge and my fortress: my God; in him will I trust. | Psalm 91:2
No evil shall befall me, neither shall any plague come near my dwelling. | Psalm 91:10
He gives his angels charge over me, to keep me in all my ways. | Psalm 91:11
No weapon that is formed against me shall prosper. | Isaiah 54:17
The Lord preserves my going out and my coming in, from this time forth and for evermore. | Psalm 121:8
The name of the Lord is a strong tower. I run into it, and I am safe. | Proverbs 18:10
The Lord is faithful. He establishes me and keeps me from evil. | 2 Thessalonians 3:3
# Strength | strength strong weak weary tired power energy endurance
I can do all things through Christ who strengthens me. | Philippians 4:13
I wait upon the Lord and renew my strength. I run and am not weary; I walk and do not faint. | Isaiah 40:31
The joy of the Lord is my strength. | Nehemiah 8:10
I am strong in the Lord, and in the power of his might. | Ephesians 6:10
I am strengthened with might by his Spirit in the inner man. | Ephesians 3:16
His grace is sufficient for me, and his strength is made perfect in my weakness. | 2 Corinthians 12:9
God is the strength of my heart, and my portion for ever. | Psalm 73:26
# Victory and authority | victory authority overcome overcomer spiritual warfare enemy devil triumph win battle dominion
Thanks be to God, who gives me the victory through my Lord Jesus Christ. | 1 Corinthians 15:57
In all these things I am more than a conqueror through him that loved me. | Romans 8:37
Greater is he that is in me than he that is in the world. | 1 John 4:4
God always causes me to triumph in Christ. | 2 Corinthians 2:14
I submit myself to God. I resist the devil, and he flees from me. | James 4:7
Jesus has given me power over all the power of the enemy, and nothing shall by any means hurt me. | Luke 10:19
The weapons of my warfare are mighty through God to the pulling down of strong holds. | 2 Corinthians 10:4
I have put on the whole armour of God, and I stand against the wiles of the devil. | Ephesians 6:11
God is for me. Who can be against me? | Romans 8:31
# Wisdom and guidance | wisdom guidance direction decision decisions choice understanding knowledge lead
I ask God for wisdom, and he gives it to me liberally. | James 1:5
I trust in the Lord with all my heart. In all my ways I acknowledge him, and he directs my paths. | Proverbs 3:5-6
Christ is made unto me wisdom from God. | 1 Corinthians 1:30
The Lord instructs me and teaches me in the way which I shall go. He guides me with his eye. | Psalm 32:8
The Spirit of truth guides me into all truth, and he shows me things to come. | John 16:13
I am led by the Spirit of God. | Romans 8:14
I hear the voice of my shepherd, and I follow him. | John 10:27
God's word is a lamp to my feet, and a light to my path. | Psalm 119:105
I have the mind of Christ. | 1 Corinthians 2:16
# Work and career | work job career business interview employment success promotion hands boss exam exams study
The Lord is with me, and that which I do, the Lord makes it to prosper. | Genesis 39:23
The Lord blesses all the work of my hand. | Deuteronomy 28:12
The Lord makes me the head, and not the tail. I am above only, and not beneath. | Deuteronomy 28:13
I commit my works to the Lord, and my thoughts are established. | Proverbs 16:3
I do my work heartily, as to the Lord, and not to men. | Colossians 3:23
I meditate in God's word day and night. I make my way prosperous, and I have good success. | Joshua 1:8
I am diligent in my business, and I shall stand before kings. | Proverbs 22:29
Promotion comes to me from God. | Psalm 75:6-7
I have a better understanding, for God gives me knowledge and skill in all learning and wisdom. | Daniel 1:17
# Marriage and family | marriage wife husband family home household spouse children
As for me and my house, we will serve the Lord. | Joshua 24:15
The Lord has joined my marriage together, and no man shall put it asunder. | Matthew 19:6
I love my wife as Christ loved the church and gave himself for it. | Ephesians 5:25
My wife is a good thing from the Lord, and I have obtained his favour. | Proverbs 18:22
Except the Lord builds the house, they labour in vain. The Lord builds my house. | Psalm 127:1
I believe on the Lord Jesus Christ, and I shall be saved, and my house. | Acts 16:31
My house is filled by wisdom with all precious and pleasant riches. | Proverbs 24:3-4
# My children | children child son daughter kids parenting seed family
All my children are taught of the Lord, and great is the peace of my children. | Isaiah 54:13
My children are an heritage of the Lord, and the fruit of the womb is his reward. | Psalm 127:3
I train up my children in the way they should go, and when they are old they will not depart from it. | Proverbs 22:6
God pours his Spirit upon my seed, and his blessing upon my offspring. | Isaiah 44:3
My children and I are for signs and for wonders from the Lord of hosts. | Isaiah 8:18
My children are mighty upon the earth, for the generation of the upright shall be blessed. | Psalm 112:2
My children are like olive plants round about my table. | Psalm 128:3
# The love of God | love loved loving charity beloved hatred
God loves me. He gave his only begotten Son for me. | John 3:16
Nothing shall be able to separate me from the love of God, which is in Christ Jesus my Lord. | Romans 8:38-39
The love of God is shed abroad in my heart by the Holy Ghost who is given to me. | Romans 5:5
I am rooted and grounded in love. | Ephesians 3:17
God loves me with an everlasting love, and with lovingkindness he has drawn me. | Jeremiah 31:3
I love others, because God first loved me. | 1 John 4:19
God's perfect love casts out fear in me. | 1 John 4:18
# Forgiveness and mercy | forgiveness forgive forgiven mercy guilt shame sin cleansed past mistakes
I have redemption through his blood, the forgiveness of my sins, according to the riches of his grace. | Ephesians 1:7
I confess my sins, and he is faithful and just to forgive me and to cleanse me from all unrighteousness. | 1 John 1:9
As far as the east is from the west, so far has he removed my transgressions from me. | Psalm 103:12
His mercies to me are new every morning. Great is his faithfulness. | Lamentations 3:22-23
I come boldly to the throne of grace. I obtain mercy, and I find grace to help in time of need. | Hebrews 4:16
I am kind and tenderhearted, and I forgive others, even as God for Christ's sake has forgiven me. | Ephesians 4:32
I forget those things which are behind, and I reach forth to those things which are before. | Philippians 3:13
# The Holy Spirit in me | holy spirit holy ghost anointing comforter power spirit of god filled gifts fruit
My body is the temple of the Holy Ghost who is in me. | 1 Corinthians 6:19
I have received power, for the Holy Ghost has come upon me, and I am a witness unto Jesus. | Acts 1:8
Out of my belly flow rivers of living water. | John 7:38
The anointing which I have received of him abides in me, and teaches me of all things. | 1 John 2:27
The Spirit helps my infirmities, and makes intercession for me. | Romans 8:26
I walk in the Spirit, and I do not fulfil the lust of the flesh. | Galatians 5:16
The Spirit bears fruit in me: love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance. | Galatians 5:22-23
I am filled with the Spirit, singing and making melody in my heart to the Lord. | Ephesians 5:18-19
# The word of God in me | word of god bible scripture meditate meditation meditating
I hide God's word in my heart, that I might not sin against him. | Psalm 119:11
The word of Christ dwells in me richly in all wisdom. | Colossians 3:16
My delight is in the law of the Lord, and in his law I meditate day and night. | Psalm 1:2
I am a doer of the word, and not a hearer only. | James 1:22
The word of God works effectually in me, because I believe. | 1 Thessalonians 2:13
God's word shall not return to him void. It accomplishes what he pleases, and it prospers. | Isaiah 55:11
The entrance of God's words gives me light. It gives me understanding. | Psalm 119:130
I am transformed by the renewing of my mind. | Romans 12:2
# Joy and thanksgiving | joy thanksgiving thankful gratitude praise rejoice happy glad sadness depression
This is the day which the Lord has made. I will rejoice and be glad in it. | Psalm 118:24
I rejoice in the Lord always. | Philippians 4:4
I will bless the Lord at all times. His praise shall continually be in my mouth. | Psalm 34:1
In everything I give thanks, for this is the will of God in Christ Jesus concerning me. | 1 Thessalonians 5:18
God has turned my mourning into dancing. He has girded me with gladness. | Psalm 30:11
In God's presence I have fulness of joy. | Psalm 16:11
God fills me with all joy and peace in believing, and I abound in hope through the power of the Holy Ghost. | Romans 15:13
# Hope and the future | hope future plans purpose destiny waiting wait patience delay
God's thoughts toward me are thoughts of peace, and not of evil, to give me an expected end. | Jeremiah 29:11
He who began a good work in me will perform it until the day of Jesus Christ. | Philippians 1:6
All things work together for my good, because I love God and am called according to his purpose. | Romans 8:28
I shall see the goodness of the Lord in the land of the living. | Psalm 27:13
I am not weary in well doing. In due season I shall reap, for I faint not. | Galatians 6:9
The Lord perfects that which concerns me. | Psalm 138:8
God is able to do exceeding abundantly above all that I ask or think, according to the power that works in me. | Ephesians 3:20
# Sleep and rest | sleep rest night bed insomnia bedtime nightmares
I lay me down in peace, and sleep, for the Lord makes me dwell in safety. | Psalm 4:8
I lie down, and I am not afraid. My sleep is sweet. | Proverbs 3:24
I laid me down and slept. I awaked, for the Lord sustained me. | Psalm 3:5
The Lord gives his beloved sleep, and I am his beloved. | Psalm 127:2
He that keeps me neither slumbers nor sleeps. | Psalm 121:3-4
He makes me lie down in green pastures. He restores my soul. | Psalm 23:2-3
# My words and my tongue | words tongue mouth speech speaking confession say declare
Death and life are in the power of my tongue, and I speak life. | Proverbs 18:21
I believe, and therefore I speak. | 2 Corinthians 4:13
The words of my mouth and the meditation of my heart are acceptable to the Lord, my strength and my redeemer. | Psalm 19:14
The Lord sets a watch before my mouth, and keeps the door of my lips. | Psalm 141:3
My tongue is health. | Proverbs 12:18
I speak that which is good to the use of edifying, and I minister grace to those who hear me. | Ephesians 4:29
This book of the law does not depart out of my mouth. | Joshua 1:8
# Holiness and temptation | holiness temptation tempted sin addiction purity flesh self control habit lust
Sin shall not have dominion over me, for I am under grace. | Romans 6:14
I am dead to sin, but alive unto God through Jesus Christ my Lord. | Romans 6:11
God is faithful. With every temptation he makes a way for me to escape, and I am able to bear it. | 1 Corinthians 10:13
I present my body a living sacrifice, holy, acceptable unto God. | Romans 12:1
I am Christ's, and I have crucified the flesh with the affections and lusts. | Galatians 5:24
I am free, for the Son has made me free indeed. | John 8:36
God works in me both to will and to do of his good pleasure. | Philippians 2:13
# Blessing | blessing blessed bless blessings abraham inheritance curse deuteronomy 28
God has blessed me with all spiritual blessings in heavenly places in Christ. | Ephesians 1:3
Christ has redeemed me from the curse of the law, being made a curse for me. | Galatians 3:13
The blessing of Abraham has come on me through Jesus Christ. | Galatians 3:14
I am Christ's, so I am Abraham's seed, and an heir according to the promise. | Galatians 3:29
I am blessed in the city, and I am blessed in the field. | Deuteronomy 28:3
I am blessed when I come in, and I am blessed when I go out. | Deuteronomy 28:6
The Lord blesses me and makes me a blessing. | Genesis 12:2
The Lord daily loads me with benefits. | Psalm 68:19
# Prayer | prayer pray praying answered answers ask asking petition
I ask, and it is given to me. I seek, and I find. I knock, and it is opened to me. | Matthew 7:7
I have confidence in God. I ask according to his will, and he hears me. | 1 John 5:14
Whatever I ask the Father in the name of Jesus, he gives it to me. | John 16:23
I abide in Christ, and his words abide in me. I ask what I will, and it is done for me. | John 15:7
I call to God, and he answers me, and shows me great and mighty things. | Jeremiah 33:3
The eyes of the Lord are over me, and his ears are open to my prayers. | 1 Peter 3:12
My fervent prayer avails much. | James 5:16
# A new day | morning day today daily start new day week year month
The Lord's mercies are new to me this morning. | Lamentations 3:22-23
This is the day which the Lord has made. I will rejoice and be glad in it. | Psalm 118:24
God causes me to hear his lovingkindness in the morning, for in him do I trust. | Psalm 143:8
The Lord goes before me. He is with me. He will not fail me, neither forsake me. | Deuteronomy 31:8
The Lord crowns my year with his goodness. | Psalm 65:11
God satisfies me early with his mercy, that I may rejoice and be glad all my days. | Psalm 90:14
My steps are ordered by the Lord, and he delights in my way. | Psalm 37:23
# Silence and stillness | silence silent still stillness quiet waiting listen
I am still, and I know that he is God. | Psalm 46:10
Truly my soul waits upon God, for from him comes my salvation. | Psalm 62:1
In quietness and in confidence is my strength. | Isaiah 30:15
I rest in the Lord, and wait patiently for him. | Psalm 37:7
The Lord fights for me, and I hold my peace. | Exodus 14:14
# Long life | long life age old years death length of days youth renewed
With long life God satisfies me, and shows me his salvation. | Psalm 91:16
He satisfies my mouth with good things, and my youth is renewed like the eagle's. | Psalm 103:5
God's word adds length of days, and long life, and peace to me. | Proverbs 3:1-2
I shall still bring forth fruit in old age. I shall be flourishing. | Psalm 92:14
As my days, so shall my strength be. | Deuteronomy 33:25
'''
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B=json.load(open(H+'/data/kjv.json'))
N=json.loads(re.search(r'NAMES=(\[.*?\])',open(H+'/app.js').read(),re.S).group(1))
def ref(s):
    m=re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$',s);b=m[1].replace('Psalm','Psalms') if m[1]=='Psalm' else m[1]
    bi=N.index(b);c,v,e=int(m[2]),int(m[3]),int(m[4] or m[3]);vs=range(v,e+1)
    return f'{bi}.{c}.{v}'+(f'-{bi}.{c}.{e}' if e!=v else ''),' '.join(B[bi][c-1][x-1] for x in vs)
out=[];n=0
for l in S.strip().splitlines():
    a=[x.strip() for x in l.lstrip('# ').split('|')]
    if l.startswith('#'):
        out.append({'n':a[0],'k':a[1],'l':[]})
        if len(sys.argv)>1:print('\n##',a[0])
    else:
        r,t=ref(a[1]);out[-1]['l'].append([a[0],r]);n+=1
        if len(sys.argv)>1:print(f'{a[1]}\n  C {a[0]}\n  V {t[:330]}')
json.dump(out,open(H+'/data/confess.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'subjects',n,'confessions')
