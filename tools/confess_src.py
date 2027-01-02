# Ready-made confessions: first-person statements written for WordAbide, each resting on one KJV passage.
# What God has given or finished is said as done ("has supplied"). Who he is, who I am in Christ, what I can do, my daily
# walk and his standing promises keep the tense of the verse ("I can do all things", "shall prosper").
# Each line: suggested wording | reference | other wordings, offered by "Change tense" in the app
# ("~" marks one that is only recognised, not offered).
# Run: python3 tools/confess_src.py  -> writes data/confessed.json and prints each line beside its verse for checking.
import json,os,re,sys
S='''
# Healing and health | healing heal healed health sick sickness disease pain illness body well whole strength stripes infirmity
Jesus has borne my griefs and carried my sorrows. | Isaiah 53:4 | Surely Jesus has borne my griefs and carried my sorrows.
He was wounded for my transgressions, and with his stripes I am healed. | Isaiah 53:5 | He was wounded for my transgressions, and with his stripes I have been healed.
Jesus himself took my infirmities and bore my sicknesses. | Matthew 8:17
By his stripes I was healed. | 1 Peter 2:24
The Lord has forgiven all my iniquities and has healed all my diseases. | Psalm 103:3 | The Lord forgives all my iniquities and heals all my diseases.
He sent his word and healed me, and delivered me from my destructions. | Psalm 107:20
The Spirit of him that raised up Jesus from the dead dwells in me, and he has quickened my mortal body. | Romans 8:11 | The Spirit of him that raised up Jesus from the dead dwells in me, and he quickens my mortal body. | The Spirit of him that raised up Jesus from the dead has dwelt in me, and he has quickened my mortal body.
I attend to God's words. They are life to me, and health to all my flesh. | Proverbs 4:20-22 | I have attended to God's words. They have been life to me, and health to all my flesh.
I shall not die, but live, and declare the works of the Lord. | Psalm 118:17 | I have not died, but lived, and I have declared the works of the Lord.
The Lord that healeth me has healed me. | Exodus 15:26 | The Lord is the Lord that healeth me.
# Who I am in Christ | identity who i am in christ in him new creation righteousness self worth i am more than this chosen accepted
I am in Christ, and I am a new creature. Old things are passed away; all things are become new. | 2 Corinthians 5:17 | I have been made a new creature in Christ. Old things have passed away; all things have become new.
I am the righteousness of God in Christ. | 2 Corinthians 5:21 | I have been made the righteousness of God in Christ.
I am God's workmanship, created in Christ Jesus unto good works. | Ephesians 2:10 | I have been made God's workmanship, created in Christ Jesus unto good works.
I am accepted in the beloved. | Ephesians 1:6 | God has made me accepted in the beloved.
I am chosen, royal, holy and God's own, called out of darkness into his marvellous light. | 1 Peter 2:9 | I have been chosen and made God's own. He has called me out of darkness into his marvellous light.
I am complete in him, who is the head of all principality and power. | Colossians 2:10 | I have been made complete in him, who is the head of all principality and power.
I am a child of God, an heir of God and a joint-heir with Christ. | Romans 8:16-17 | I have been made a child of God, an heir of God and a joint-heir with Christ.
I am crucified with Christ: nevertheless I live; yet not I, but Christ lives in me. | Galatians 2:20 | I have been crucified with Christ: nevertheless I have lived; yet not I, but Christ has lived in me.
There is no condemnation for me, because I am in Christ Jesus. | Romans 8:1 | Condemnation has been taken away from me, because I have been placed in Christ Jesus.
God has raised me up together with Christ, and has made me sit in heavenly places in Christ Jesus. | Ephesians 2:6 | God has raised me up together with Christ, and made me sit in heavenly places in Christ Jesus.
# Righteousness | righteousness righteous justified right standing guilt condemnation
I have been justified by faith, and I have peace with God through my Lord Jesus Christ. | Romans 5:1 | I am justified by faith, and I have peace with God through my Lord Jesus Christ. | I have been justified by faith, and I have received peace with God through my Lord Jesus Christ.
I have received abundance of grace and the gift of righteousness, and I reign in life by Jesus Christ. | Romans 5:17 | I have received abundance of grace and the gift of righteousness, and I have reigned in life by Jesus Christ.
Christ was made sin for me, and I am the righteousness of God in him. | 2 Corinthians 5:21 | Christ was made sin for me, that I might be made the righteousness of God in him. | Christ was made sin for me, and I have been made the righteousness of God in him.
Christ Jesus is made unto me wisdom, and righteousness, and sanctification, and redemption. | 1 Corinthians 1:30 | Christ Jesus has been made unto me wisdom, and righteousness, and sanctification, and redemption.
Nobody can lay anything to my charge. It is God that justifies me. | Romans 8:33 | Nobody has been able to lay anything to my charge, for God has justified me.
I have been justified freely by his grace, through the redemption that is in Christ Jesus. | Romans 3:24 | I am justified freely by his grace, through the redemption that is in Christ Jesus.
My path is as the shining light, that shines more and more unto the perfect day. | Proverbs 4:18 | My path has been as the shining light. It has shone more and more.
# Faith | faith believe believing trust doubt unbelief confidence mountain moving
I walk by faith, not by sight. | 2 Corinthians 5:7 | I have walked by faith, not by sight.
I am the just, and I live by faith. | Romans 1:17 | I have been made just, and I have lived by faith.
Faith comes to me by hearing, and hearing by the word of God. | Romans 10:17 | Faith came to me by hearing, and hearing by the word of God.
I have faith in God. I speak to the mountain, I do not doubt in my heart, and I have what I say. | Mark 11:22-23 | I have had faith in God. I spoke to the mountain, I did not doubt in my heart, and I have had what I said.
When I prayed, I believed that I received, and I have what I desired. | Mark 11:24 | When I pray, I believe that I receive, and I shall have what I desire. | When I prayed, I believed that I received, and I have had what I desired.
I am born of God, and I overcome the world. This is the victory: my faith. | 1 John 5:4 | I was born of God, and I have overcome the world. My faith has been the victory.
All things are possible to me, because I believe. | Mark 9:23 | All things have been possible to me, because I believed.
I hold fast the profession of my faith without wavering, for he is faithful that promised. | Hebrews 10:23 | I have held fast the profession of my faith without wavering, for he who promised has been faithful.
# Provision and prosperity | provision prosperity prosper finance finances money wealth need needs supply abundance lack bills debt increase
My God has supplied all my need according to his riches in glory by Christ Jesus. | Philippians 4:19 | My God supplies all my need according to his riches in glory by Christ Jesus.
The Lord is my shepherd; I shall not want. | Psalm 23:1 | The Lord has been my shepherd; I have not lacked.
Jesus was rich, yet for my sake he became poor, and through his poverty I have been made rich. | 2 Corinthians 8:9 | Jesus was rich, yet for my sake he became poor, that I through his poverty might be rich.
God has made all grace abound toward me. I have all sufficiency in all things, and I abound to every good work. | 2 Corinthians 9:8 | God is able to make all grace abound toward me. I have all sufficiency in all things, and I abound to every good work. | God has made all grace abound toward me. I have had all sufficiency in all things, and I have abounded to every good work.
The Lord my God has given me power to get wealth. | Deuteronomy 8:18 | The Lord my God gives me power to get wealth.
I am like a tree planted by the rivers of water. Whatever I do shall prosper. | Psalm 1:3 | I have been like a tree planted by the rivers of water. Whatever I did has prospered.
I seek first the kingdom of God and his righteousness, and all these things have been added to me. | Matthew 6:33 | I seek first the kingdom of God and his righteousness, and all these things are added to me. | I sought first the kingdom of God and his righteousness, and all these things have been added to me.
The blessing of the Lord has made me rich, and he has added no sorrow with it. | Proverbs 10:22 | The blessing of the Lord makes me rich, and he adds no sorrow with it.
I give, and it has been given to me: good measure, pressed down, shaken together, and running over. | Luke 6:38 | I give, and it is given to me: good measure, pressed down, shaken together, and running over. | I gave, and it has been given to me: good measure, pressed down, shaken together, and running over.
I seek the Lord, and I shall not want any good thing. | Psalm 34:10 | I sought the Lord, and I have not lacked any good thing.
# Favour | favour favor favoured open doors acceptance goodwill
The Lord has blessed me, and with favour he has compassed me as with a shield. | Psalm 5:12 | The Lord blesses me, and with favour he compasses me as with a shield.
The Lord has given me grace and glory. No good thing will he withhold from me as I walk uprightly. | Psalm 84:11 | The Lord gives me grace and glory. No good thing will he withhold from me as I walk uprightly. | The Lord has given me grace and glory. No good thing has he withheld from me as I walked uprightly.
Surely goodness and mercy shall follow me all the days of my life. | Psalm 23:6 | Goodness and mercy have followed me all the days of my life.
I have found favour and good understanding in the sight of God and man. | Proverbs 3:4 | I find favour and good understanding in the sight of God and man.
His favour is life to me. Weeping may endure for a night, but my joy comes in the morning. | Psalm 30:5 | His favour has been life to me. Weeping endured for a night, but my joy came in the morning.
God has set before me an open door, and no man can shut it. | Revelation 3:8 | God has set before me an open door, and no man has been able to shut it.
The beauty of the Lord my God is upon me, and he has established the work of my hands. | Psalm 90:17 | The beauty of the Lord my God is upon me, and he establishes the work of my hands. | The beauty of the Lord my God has been upon me, and he has established the work of my hands.
# Peace of mind | peace anxiety anxious worry stress calm rest mind troubled fearful thoughts
Jesus has given me his peace. I do not let my heart be troubled, neither do I let it be afraid. | John 14:27 | Jesus has given me his peace. I have not let my heart be troubled, neither have I let it be afraid.
The peace of God, which passes all understanding, keeps my heart and mind through Christ Jesus. | Philippians 4:7 | The peace of God, which passes all understanding, has kept my heart and mind through Christ Jesus.
God keeps me in perfect peace, because my mind is stayed on him and I trust in him. | Isaiah 26:3 | God has kept me in perfect peace, because my mind was stayed on him and I trusted in him.
I have cast all my care upon him, for he cares for me. | 1 Peter 5:7 | I cast all my care upon him, for he cares for me. | I have cast all my care upon him, for he has cared for me.
I am anxious about nothing. In everything, by prayer with thanksgiving, I make my requests known to God. | Philippians 4:6 | I have been anxious about nothing. In everything, by prayer with thanksgiving, I have made my requests known to God.
I let the peace of God rule in my heart, and I am thankful. | Colossians 3:15 | I have let the peace of God rule in my heart, and I have been thankful.
I came to Jesus, and he has given me rest. | Matthew 11:28 | I come to Jesus, and he gives me rest.
I am of good cheer, for Jesus has overcome the world. | John 16:33 | I have been of good cheer, for Jesus has overcome the world.
# Freedom from fear | fear afraid courage bold boldness brave terror
God has not given me the spirit of fear, but of power, and of love, and of a sound mind. | 2 Timothy 1:7 | God has not given me the spirit of fear. He has given me power, and love, and a sound mind.
The Lord is my light and my salvation. Whom shall I fear? | Psalm 27:1 | The Lord has been my light and my salvation. I have feared no one.
The Lord is the strength of my life. Of whom shall I be afraid? | Psalm 27:1 | The Lord has been the strength of my life. I have been afraid of no one.
I will not fear, for God is with me. He has strengthened me, he has helped me, and he has upheld me. | Isaiah 41:10 | I fear not, for God is with me. He strengthens me, he helps me, and he upholds me. | I have not feared, for God has been with me. He has strengthened me, he has helped me, and he has upheld me.
I am strong and of a good courage, for the Lord my God is with me wherever I go. | Joshua 1:9 | I have been strong and of a good courage, for the Lord my God has been with me wherever I went.
The Lord is my helper, and I will not fear what man shall do to me. | Hebrews 13:6 | The Lord has been my helper, and I have not feared what man could do to me.
Though I walk through the valley of the shadow of death, I will fear no evil, for God is with me. | Psalm 23:4 | I walked through the valley of the shadow of death, and I feared no evil, for God was with me.
I am righteous in Christ, and I am bold as a lion. | Proverbs 28:1 | I have been made righteous in Christ, and I have been bold as a lion.
# Protection | protection safety safe danger travel evil angels shield psalm 91 cover keep
I dwell in the secret place of the most High, and I abide under the shadow of the Almighty. | Psalm 91:1 | I have dwelt in the secret place of the most High, and I have abided under the shadow of the Almighty.
The Lord is my refuge and my fortress: my God; in him will I trust. | Psalm 91:2 | The Lord has been my refuge and my fortress: my God; in him have I trusted.
No evil shall befall me, neither shall any plague come near my dwelling. | Psalm 91:10 | No evil has befallen me, neither has any plague come near my dwelling.
He has given his angels charge over me, to keep me in all my ways. | Psalm 91:11 | He gives his angels charge over me, to keep me in all my ways. | He has given his angels charge over me, and they have kept me in all my ways.
No weapon formed against me shall prosper. | Isaiah 54:17 | ~No weapon that is formed against me shall prosper. | No weapon that was formed against me has prospered.
The Lord preserves my going out and my coming in, from this time forth and for evermore. | Psalm 121:8 | The Lord has preserved my going out and my coming in.
The name of the Lord is a strong tower. I run into it, and I am safe. | Proverbs 18:10 | The name of the Lord has been my strong tower. I ran into it, and I have been safe.
The Lord is faithful. He establishes me and keeps me from evil. | 2 Thessalonians 3:3 | The Lord has been faithful. He has established me and kept me from evil.
# Strength | strength strong weak weary tired power energy endurance
I can do all things through Christ who strengthens me. | Philippians 4:13 | I have done all things through Christ who strengthened me.
I wait upon the Lord and renew my strength. I run and am not weary; I walk and do not faint. | Isaiah 40:31 | I waited upon the Lord, and he has renewed my strength. I have run and not been weary; I have walked and not fainted.
The joy of the Lord is my strength. | Nehemiah 8:10 | The joy of the Lord has been my strength.
I am strong in the Lord, and in the power of his might. | Ephesians 6:10 | I have been strong in the Lord, and in the power of his might.
I have been strengthened with might by his Spirit in the inner man. | Ephesians 3:16 | I am strengthened with might by his Spirit in the inner man.
His grace is sufficient for me, and his strength is made perfect in my weakness. | 2 Corinthians 12:9 | His grace has been sufficient for me, and his strength has been made perfect in my weakness.
God is the strength of my heart, and my portion for ever. | Psalm 73:26 | God has been the strength of my heart, and my portion.
# Victory and authority | victory authority overcome overcomer spiritual warfare enemy devil triumph win battle dominion
Thanks be to God, who has given me the victory through my Lord Jesus Christ. | 1 Corinthians 15:57 | Thanks be to God, who gives me the victory through my Lord Jesus Christ.
In all these things I am more than a conqueror through him that loved me. | Romans 8:37 | In all these things I have been more than a conqueror through him that loved me.
Greater is he that is in me than he that is in the world. | 1 John 4:4 | I have overcome, because greater is he that is in me than he that is in the world.
God always causes me to triumph in Christ. | 2 Corinthians 2:14 | God has always caused me to triumph in Christ.
I submit myself to God. I resist the devil, and he flees from me. | James 4:7 | I submitted myself to God. I resisted the devil, and he has fled from me.
Jesus has given me power over all the power of the enemy, and nothing shall by any means hurt me. | Luke 10:19 | Jesus has given me power over all the power of the enemy, and nothing has by any means hurt me.
The weapons of my warfare are mighty through God to the pulling down of strong holds. | 2 Corinthians 10:4 | The weapons of my warfare have been mighty through God, and strong holds have been pulled down.
I have put on the whole armour of God, and I stand against the wiles of the devil. | Ephesians 6:11 | I have put on the whole armour of God, and I have stood against the wiles of the devil.
God is for me. Who can be against me? | Romans 8:31 | God has been for me, and no one has prevailed against me.
# Wisdom and guidance | wisdom guidance direction decision decisions choice understanding knowledge lead
I asked God for wisdom, and he has given it to me liberally. | James 1:5 | I ask God for wisdom, and he gives it to me liberally.
I trust in the Lord with all my heart. In all my ways I acknowledge him, and he directs my paths. | Proverbs 3:5-6 | I trusted in the Lord with all my heart. In all my ways I acknowledged him, and he has directed my paths.
Christ is made unto me wisdom from God. | 1 Corinthians 1:30 | Christ has been made unto me wisdom from God.
The Lord instructs me and teaches me in the way which I shall go. He guides me with his eye. | Psalm 32:8 | The Lord has instructed me and taught me in the way which I should go. He has guided me with his eye.
The Spirit of truth guides me into all truth, and he shows me things to come. | John 16:13 | The Spirit of truth has guided me into all truth, and he has shown me things to come.
I am led by the Spirit of God. | Romans 8:14 | I have been led by the Spirit of God.
I hear the voice of my shepherd, and I follow him. | John 10:27 | I have heard the voice of my shepherd, and I have followed him.
God's word is a lamp to my feet, and a light to my path. | Psalm 119:105 | God's word has been a lamp to my feet, and a light to my path.
I have the mind of Christ. | 1 Corinthians 2:16 | I have been given the mind of Christ.
# Work and career | work job career business interview employment success promotion hands boss exam exams study
The Lord is with me, and that which I do, the Lord makes it to prosper. | Genesis 39:23 | The Lord has been with me, and that which I did, the Lord made it to prosper.
The Lord has blessed all the work of my hand. | Deuteronomy 28:12 | The Lord blesses all the work of my hand.
The Lord has made me the head, and not the tail. I am above only, and not beneath. | Deuteronomy 28:13 | The Lord makes me the head, and not the tail. I am above only, and not beneath. | The Lord has made me the head, and not the tail. I have been above only, and not beneath.
I have committed my works to the Lord, and my thoughts are established. | Proverbs 16:3 | I commit my works to the Lord, and my thoughts are established. | I committed my works to the Lord, and my thoughts have been established.
I do my work heartily, as to the Lord, and not to men. | Colossians 3:23 | I have done my work heartily, as to the Lord, and not to men.
I meditate in God's word day and night. I make my way prosperous, and I have good success. | Joshua 1:8 | I have meditated in God's word day and night. My way has been made prosperous, and I have had good success.
I am diligent in my business, and I shall stand before kings. | Proverbs 22:29 | I have been diligent in my business, and I have stood before kings.
Promotion has come to me from God. | Psalm 75:6-7 | Promotion comes to me from God.
God has given me knowledge and skill in all learning and wisdom, and I have understanding. | Daniel 1:17 | I have a better understanding, for God gives me knowledge and skill in all learning and wisdom. | God has given me knowledge and skill in all learning and wisdom, and I have had understanding.
# Marriage and family | marriage wife husband family home household spouse children
As for me and my house, we will serve the Lord. | Joshua 24:15 | As for me and my house, we have served the Lord.
The Lord has joined my marriage together, and no man shall put it asunder. | Matthew 19:6 | The Lord joined my marriage together, and no man has put it asunder.
I love my wife as Christ loved the church and gave himself for it. | Ephesians 5:25 | I have loved my wife as Christ loved the church and gave himself for it.
My wife is a good thing from the Lord, and I have obtained his favour. | Proverbs 18:22 | My wife has been a good thing from the Lord, and I have obtained his favour.
The Lord has built my house, and I do not labour in vain. | Psalm 127:1 | Except the Lord builds the house, they labour in vain. The Lord builds my house. | The Lord has built my house, and I have not laboured in vain.
I believe on the Lord Jesus Christ, and I have been saved, and my house. | Acts 16:31 | I believe on the Lord Jesus Christ, and I shall be saved, and my house. | I believed on the Lord Jesus Christ, and I have been saved, and my house.
My house has been filled by wisdom with all precious and pleasant riches. | Proverbs 24:3-4 | My house is filled by wisdom with all precious and pleasant riches.
# My children | children child son daughter kids parenting seed family
All my children are taught of the Lord, and great is the peace of my children. | Isaiah 54:13 | All my children have been taught of the Lord, and great has been the peace of my children.
My children are an heritage of the Lord, and the fruit of the womb is his reward. | Psalm 127:3 | The Lord has given me my children as an heritage. The fruit of the womb has been his reward.
I train up my children in the way they should go, and when they are old they will not depart from it. | Proverbs 22:6 | I trained up my children in the way they should go, and they have not departed from it.
God has poured his Spirit upon my seed, and his blessing upon my offspring. | Isaiah 44:3 | God pours his Spirit upon my seed, and his blessing upon my offspring.
My children and I are for signs and for wonders from the Lord of hosts. | Isaiah 8:18 | My children and I have been for signs and for wonders from the Lord of hosts.
My children are mighty upon the earth, for the generation of the upright shall be blessed. | Psalm 112:2 | My children have been mighty upon the earth, for the generation of the upright has been blessed.
My children are like olive plants round about my table. | Psalm 128:3 | My children have been like olive plants round about my table.
# The love of God | love loved loving charity beloved hatred
God loves me. He gave his only begotten Son for me. | John 3:16 | God has loved me. He gave his only begotten Son for me.
Nothing shall be able to separate me from the love of God, which is in Christ Jesus my Lord. | Romans 8:38-39 | Nothing has been able to separate me from the love of God, which is in Christ Jesus my Lord.
The love of God is shed abroad in my heart by the Holy Ghost who is given to me. | Romans 5:5 | The love of God has been shed abroad in my heart by the Holy Ghost who was given to me.
I am rooted and grounded in love. | Ephesians 3:17 | I have been rooted and grounded in love.
God has loved me with an everlasting love, and with lovingkindness he has drawn me. | Jeremiah 31:3 | God loves me with an everlasting love, and with lovingkindness he has drawn me.
I love others, because God first loved me. | 1 John 4:19 | I have loved others, because God first loved me.
God's perfect love has cast out fear in me. | 1 John 4:18 | God's perfect love casts out fear in me.
# Forgiveness and mercy | forgiveness forgive forgiven mercy guilt shame sin cleansed past mistakes
I have redemption through his blood, the forgiveness of my sins, according to the riches of his grace. | Ephesians 1:7 | I have received redemption through his blood, the forgiveness of my sins, according to the riches of his grace.
I have confessed my sins, and he has forgiven me and cleansed me from all unrighteousness, for he is faithful and just. | 1 John 1:9 | I confess my sins, and he is faithful and just to forgive me and to cleanse me from all unrighteousness. | I confessed my sins, and he was faithful and just to forgive me, and he has cleansed me from all unrighteousness.
As far as the east is from the west, so far has he removed my transgressions from me. | Psalm 103:12
His mercies to me are new every morning. Great is his faithfulness. | Lamentations 3:22-23 | His mercies to me have been new every morning. Great has been his faithfulness.
I come boldly to the throne of grace. I obtain mercy, and I find grace to help in time of need. | Hebrews 4:16 | I came boldly to the throne of grace. I have obtained mercy, and I have found grace to help in time of need.
I am kind and tenderhearted, and I forgive others, even as God for Christ's sake has forgiven me. | Ephesians 4:32 | I have been kind and tenderhearted, and I have forgiven others, even as God for Christ's sake has forgiven me.
I forget those things which are behind, and I reach forth to those things which are before. | Philippians 3:13 | I have forgotten those things which are behind, and I have reached forth to those things which are before.
# The Holy Spirit in me | holy spirit holy ghost anointing comforter power spirit of god filled gifts fruit
My body is the temple of the Holy Ghost who is in me. | 1 Corinthians 6:19 | My body has been made the temple of the Holy Ghost who is in me.
I have received power, for the Holy Ghost has come upon me, and I am a witness unto Jesus. | Acts 1:8 | I have received power, for the Holy Ghost has come upon me, and I have been a witness unto Jesus.
Out of my belly flow rivers of living water. | John 7:38 | Out of my belly have flowed rivers of living water.
The anointing which I have received of him abides in me, and teaches me of all things. | 1 John 2:27 | The anointing which I have received of him has abided in me, and has taught me of all things.
The Spirit helps my infirmities, and makes intercession for me. | Romans 8:26 | The Spirit has helped my infirmities, and has made intercession for me.
I walk in the Spirit, and I do not fulfil the lust of the flesh. | Galatians 5:16 | I have walked in the Spirit, and I have not fulfilled the lust of the flesh.
The Spirit bears fruit in me: love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance. | Galatians 5:22-23 | The Spirit has borne fruit in me: love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance.
I am filled with the Spirit, singing and making melody in my heart to the Lord. | Ephesians 5:18-19 | I have been filled with the Spirit, singing and making melody in my heart to the Lord.
# The word of God in me | word of god bible scripture meditate meditation meditating
I have hidden God's word in my heart, that I might not sin against him. | Psalm 119:11 | I hide God's word in my heart, that I might not sin against him.
The word of Christ dwells in me richly in all wisdom. | Colossians 3:16 | The word of Christ has dwelt in me richly in all wisdom.
My delight is in the law of the Lord, and in his law I meditate day and night. | Psalm 1:2 | My delight has been in the law of the Lord, and in his law I have meditated day and night.
I am a doer of the word, and not a hearer only. | James 1:22 | I have been a doer of the word, and not a hearer only.
The word of God works effectually in me, because I believe. | 1 Thessalonians 2:13 | The word of God has worked effectually in me, because I believed.
God's word shall not return to him void. It accomplishes what he pleases, and it prospers. | Isaiah 55:11 | God's word has not returned to him void. It has accomplished what he pleased, and it has prospered.
The entrance of God's words gives me light. It gives me understanding. | Psalm 119:130 | The entrance of God's words has given me light. It has given me understanding.
I have been transformed by the renewing of my mind. | Romans 12:2 | I am transformed by the renewing of my mind.
# Joy and thanksgiving | joy thanksgiving thankful gratitude praise rejoice happy glad sadness depression
This is the day which the Lord has made. I will rejoice and be glad in it. | Psalm 118:24 | This is the day which the Lord has made. I have rejoiced and been glad in it.
I rejoice in the Lord always. | Philippians 4:4 | I have rejoiced in the Lord always.
I will bless the Lord at all times. His praise shall continually be in my mouth. | Psalm 34:1 | I have blessed the Lord at all times. His praise has continually been in my mouth.
In everything I give thanks, for this is the will of God in Christ Jesus concerning me. | 1 Thessalonians 5:18 | In everything I have given thanks, for this has been the will of God in Christ Jesus concerning me.
God has turned my mourning into dancing. He has girded me with gladness. | Psalm 30:11
In God's presence I have fulness of joy. | Psalm 16:11 | In God's presence I have had fulness of joy.
God has filled me with all joy and peace in believing, and I abound in hope through the power of the Holy Ghost. | Romans 15:13 | God fills me with all joy and peace in believing, and I abound in hope through the power of the Holy Ghost. | God has filled me with all joy and peace in believing, and I have abounded in hope through the power of the Holy Ghost.
# Hope and the future | hope future plans purpose destiny waiting wait patience delay
God's thoughts toward me are thoughts of peace, and not of evil, to give me an expected end. | Jeremiah 29:11 | God's thoughts toward me have been thoughts of peace, and not of evil, and he has given me an expected end.
He who began a good work in me will perform it until the day of Jesus Christ. | Philippians 1:6 | He who began a good work in me has performed it.
All things work together for my good, because I love God and am called according to his purpose. | Romans 8:28 | All things have worked together for my good, because I have loved God and was called according to his purpose.
I shall see the goodness of the Lord in the land of the living. | Psalm 27:13 | I have seen the goodness of the Lord in the land of the living.
I am not weary in well doing. In due season I shall reap, for I faint not. | Galatians 6:9 | I was not weary in well doing. In due season I have reaped, for I did not faint.
The Lord has perfected that which concerns me. | Psalm 138:8 | The Lord perfects that which concerns me. | The Lord has perfected that which concerned me.
God is able to do exceeding abundantly above all that I ask or think, according to the power that works in me. | Ephesians 3:20 | God has done exceeding abundantly above all that I asked or thought, according to the power that has worked in me.
# Sleep and rest | sleep rest night bed insomnia bedtime nightmares
I lay me down in peace, and sleep, for the Lord makes me dwell in safety. | Psalm 4:8 | I laid me down in peace, and slept, for the Lord has made me dwell in safety.
I lie down, and I am not afraid. My sleep is sweet. | Proverbs 3:24 | I lay down, and I was not afraid. My sleep has been sweet.
I laid me down and slept. I awaked, for the Lord sustained me. | Psalm 3:5
The Lord gives his beloved sleep, and I am his beloved. | Psalm 127:2 | The Lord has given his beloved sleep, and he has given it to me.
He that keeps me neither slumbers nor sleeps. | Psalm 121:3-4 | He that kept me has neither slumbered nor slept.
He makes me lie down in green pastures. He has restored my soul. | Psalm 23:2-3 | He makes me lie down in green pastures. He restores my soul. | He has made me lie down in green pastures. He has restored my soul.
# My words and my tongue | words tongue mouth speech speaking confession say declare
Death and life are in the power of my tongue, and I speak life. | Proverbs 18:21 | Death and life were in the power of my tongue, and I have spoken life.
I believe, and therefore I speak. | 2 Corinthians 4:13 | I believed, and therefore have I spoken.
The words of my mouth and the meditation of my heart are acceptable to the Lord, my strength and my redeemer. | Psalm 19:14 | The words of my mouth and the meditation of my heart have been acceptable to the Lord, my strength and my redeemer.
The Lord has set a watch before my mouth, and he keeps the door of my lips. | Psalm 141:3 | The Lord sets a watch before my mouth, and keeps the door of my lips. | The Lord has set a watch before my mouth, and has kept the door of my lips.
My tongue is health. | Proverbs 12:18 | My tongue has been health.
I speak that which is good to the use of edifying, and I minister grace to those who hear me. | Ephesians 4:29 | I have spoken that which was good to the use of edifying, and I have ministered grace to those who heard me.
This book of the law does not depart out of my mouth. | Joshua 1:8 | This book of the law has not departed out of my mouth.
# Holiness and temptation | holiness temptation tempted sin addiction purity flesh self control habit lust
Sin shall not have dominion over me, for I am under grace. | Romans 6:14 | Sin has not had dominion over me, for I have been brought under grace.
I am dead to sin, but alive unto God through Jesus Christ my Lord. | Romans 6:11 | I have died to sin, and I have been made alive unto God through Jesus Christ my Lord.
God is faithful. With every temptation he makes a way for me to escape, and I am able to bear it. | 1 Corinthians 10:13 | God has been faithful. With every temptation he made a way for me to escape, and I have been able to bear it.
I have presented my body a living sacrifice, holy, acceptable unto God. | Romans 12:1 | I present my body a living sacrifice, holy, acceptable unto God.
I am Christ's, and I have crucified the flesh with the affections and lusts. | Galatians 5:24 | I have been made Christ's, and I have crucified the flesh with the affections and lusts.
I am free, for the Son has made me free indeed. | John 8:36 | The Son has made me free, and I have been free indeed.
God works in me both to will and to do of his good pleasure. | Philippians 2:13 | God has worked in me both to will and to do of his good pleasure.
# Blessing | blessing blessed bless blessings abraham inheritance curse deuteronomy 28
God has blessed me with all spiritual blessings in heavenly places in Christ. | Ephesians 1:3
Christ has redeemed me from the curse of the law, being made a curse for me. | Galatians 3:13
The blessing of Abraham has come on me through Jesus Christ. | Galatians 3:14
I am Christ's, so I am Abraham's seed, and an heir according to the promise. | Galatians 3:29 | I have been made Christ's, so I have been made Abraham's seed, and an heir according to the promise.
I am blessed in the city, and I am blessed in the field. | Deuteronomy 28:3 | I have been blessed in the city, and I have been blessed in the field.
I am blessed when I come in, and I am blessed when I go out. | Deuteronomy 28:6 | I have been blessed when I came in, and I have been blessed when I went out.
The Lord has blessed me and has made me a blessing. | Genesis 12:2 | The Lord blesses me and makes me a blessing.
The Lord daily loads me with benefits. | Psalm 68:19 | The Lord has daily loaded me with benefits.
# Prayer | prayer pray praying answered answers ask asking petition
I asked, and it has been given to me. I sought, and I have found. I knocked, and it has been opened to me. | Matthew 7:7 | I ask, and it is given to me. I seek, and I find. I knock, and it is opened to me.
I have confidence in God. I ask according to his will, and he hears me. | 1 John 5:14 | I have had confidence in God. I asked according to his will, and he has heard me.
Whatever I ask the Father in the name of Jesus, he gives it to me. | John 16:23 | Whatever I asked the Father in the name of Jesus, he has given it to me.
I abide in Christ, and his words abide in me. I ask what I will, and it is done for me. | John 15:7 | I have abided in Christ, and his words have abided in me. I asked what I would, and it has been done for me.
I called to God, and he has answered me, and has shown me great and mighty things. | Jeremiah 33:3 | I call to God, and he answers me, and shows me great and mighty things.
The eyes of the Lord are over me, and his ears are open to my prayers. | 1 Peter 3:12 | The eyes of the Lord have been over me, and his ears have been open to my prayers.
My fervent prayer avails much. | James 5:16 | My fervent prayer has availed much.
# A new day | morning day today daily start new day week year month
The Lord's mercies are new to me this morning. | Lamentations 3:22-23 | The Lord's mercies have been new to me this morning.
This is the day which the Lord has made. I will rejoice and be glad in it. | Psalm 118:24 | This is the day which the Lord has made. I have rejoiced and been glad in it.
God causes me to hear his lovingkindness in the morning, for in him do I trust. | Psalm 143:8 | God has caused me to hear his lovingkindness in the morning, for in him have I trusted.
The Lord goes before me. He is with me. He will not fail me, neither forsake me. | Deuteronomy 31:8 | The Lord has gone before me. He has been with me. He has not failed me, neither has he forsaken me.
The Lord has crowned my year with his goodness. | Psalm 65:11 | The Lord crowns my year with his goodness.
God has satisfied me early with his mercy, that I may rejoice and be glad all my days. | Psalm 90:14 | God satisfies me early with his mercy, that I may rejoice and be glad all my days. | God has satisfied me early with his mercy, and I have rejoiced and been glad all my days.
My steps are ordered by the Lord, and he delights in my way. | Psalm 37:23 | My steps have been ordered by the Lord, and he has delighted in my way.
# Silence and stillness | silence silent still stillness quiet waiting listen
I am still, and I know that he is God. | Psalm 46:10 | I have been still, and I have known that he is God.
Truly my soul waits upon God, for from him comes my salvation. | Psalm 62:1 | My soul has waited upon God, and from him my salvation has come.
In quietness and in confidence is my strength. | Isaiah 30:15 | In quietness and in confidence has been my strength.
I rest in the Lord, and wait patiently for him. | Psalm 37:7 | I have rested in the Lord, and waited patiently for him.
The Lord fights for me, and I hold my peace. | Exodus 14:14 | The Lord has fought for me, and I have held my peace.
# Long life | long life age old years death length of days youth renewed
With long life God satisfies me, and shows me his salvation. | Psalm 91:16 | With long life God has satisfied me, and he has shown me his salvation.
He satisfies my mouth with good things, and my youth is renewed like the eagle's. | Psalm 103:5 | He has satisfied my mouth with good things, and my youth has been renewed like the eagle's.
God's word adds length of days, and long life, and peace to me. | Proverbs 3:1-2 | God's word has added length of days, and long life, and peace to me.
I shall still bring forth fruit in old age. I shall be flourishing. | Psalm 92:14 | I have still brought forth fruit in old age. I have been flourishing.
As my days, so shall my strength be. | Deuteronomy 33:25 | As my days, so has my strength been.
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
        r,t=ref(a[1]);out[-1]['l'].append([a[0],r]+a[2:]);n+=1
        if len(sys.argv)>1:print(f'{a[1]}\n  C {a[0]}\n  A {a[2:]}\n  V {t[:330]}')
json.dump(out,open(H+'/data/confessed.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'subjects',n,'confessions')
