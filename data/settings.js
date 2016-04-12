// all site functionality settings should reside here. But not the LOCALIZATION options. 
var settings = {
	debug : true,
	language : 'en',
	manifest : {
		path : "",
		manifest: [
				{id:"videoMp4", src:"vid/car.mp4"},
				{id:"videoWebm", src:"vid/car.webm"},
				{id:"hotspot1", src:"img/hotspot.png"}
			]
	},
	
	videoData:{
		id : "bgvid",
		class :  "fullscreen-bg__video",
		stopTime : 0.8,
		vidEaseTime : 1,
		direction : 0,
		duration : 31,
		time : 0,
		speed : 4,
	},
	
	fps : {
		fps: 60,
		now:0,
		then : Date.now(),
		interval : 1000/60,
		delta:0,
	},

	hotspots:[]	
};