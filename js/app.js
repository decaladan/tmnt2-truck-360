var app = {

	/*DOM ELEMENTS */
	container: document.getElementById("container"),
	vid : document.getElementById("bgvid"),
	hotspot: document.getElementById("hotSpot1"),

	debug:true,
	mouse:{},
	vidData:{},

	/*FPS SETTINGS */
	fps: 60,
	now:0,
	then : Date.now(),
	interval : 1000/60,
	delta:0,

	/*---------------------------------------------------
						INITIALIZERS
	--------------------------------------------------*/
	init:function(){
		console.log("app init");
		
		if(app.debug){
			app.intiStats();
		}
		
		app.initVars();
		app.initVideo();
		app.bindEvents();
		app.animate();
	},
	
	intiStats:function(){
		// stats
		app.stats = new Stats();
		app.stats.setMode( 0 );

		// align top-left
		app.stats.domElement.style.position = 'absolute';
		app.stats.domElement.style.left = '0px';
		app.stats.domElement.style.top = '0px';
		
		document.body.appendChild( app.stats.domElement );
	},

	initVars:function(){
		app.mouse.x = 0;
		app.mouse.oldPos = 0;
		app.down = false;
		app.render = false;
		app.vidData.direction = 1;
		app.vidData.speed = 4;
		app.vidData.time = 0;
	},
	
	initVideo:function(){
		app.vidData.duration = app.vid.duration;

		var preload = new createjs.LoadQueue();
		
		preload.addEventListener("fileload", app.handleFileComplete);
		
		preload.loadFile("vid/car.webm");
		
		console.log("load");
	},

	bindEvents:function(){
		console.log("Events binded.");
		
		if( Detectizr.device.type == "desktop" ){
			app.container.addEventListener('mousemove', app.onMouseMove, false);
			app.container.addEventListener('mousedown', app.onMouseDown, false);
			app.container.addEventListener('mouseup', app.onMouseUp, false);
		} else {
			app.container.addEventListener('click', app.playVid, false);
			window.addEventListener('touchmove',app.onTouchMove, false);
		}
	},
	/*--------------------------------------------------*/

	/*---------------------------------------------------
						EVENT HANDLERS
	----------------------------------------------------*/

	handleFileComplete:function(event){
		var sources = app.vid.getElementsByTagName('source');
		sources[0].src = event.result.src;
		sources[1].src = event.result.src;
		app.vid.load();
	},
	
	playVid:function (){
		app.vid.play();
		app.vid.pause();
		app.container.removeEventListener('click', app.playVid, false);
	},

	onMouseDown : function(event){
		app.down = true;
		app.render = true;
	},

	onMouseUp : function(event){
		app.down = false;
		TweenMax.delayedCall( 0.8, function(){ app.render = false; } );
	},

	onMouseMove : function(event){
		if(app.down){
			app.mouse.x = ( event.clientX / window.innerWidth );
			app.setVideoDirection();
		}
	},

	onTouchMove : function (event) {
		app.mouse.x = ( event.targetTouches[0].pageX / window.innerWidth );
		app.setVideoDirection();
	},
	/*--------------------------------------------------*/
	
	/*---------------------------------------------------
						FUNCTIONS
	---------------------------------------------------*/
	moveHotSpot:function (){
		var frame = Math.floor(app.vid.currentTime * 24) * 3;
		
		var rect = app.vid.getBoundingClientRect();
		
		var w = app.vid.offsetWidth/1280;
		
		var transfromString = ("translate("+pos[frame]*w+"px,"+((pos[frame+1]*w)-27.5) +"px) scale("+scale[frame]/100+","+scale[frame+1]/100+")");
		
		// attach all transform stuff
		app.hotspot.style.webkitTransform = transfromString;
		app.hotspot.style.MozTransform = transfromString;
		app.hotspot.style.msTransform = transfromString;
		app.hotspot.style.OTransform = transfromString;
		app.hotspot.style.transform = transfromString;
	},

	setVideoDirection:function(){
		if( app.mouse.x < app.mouse.oldPos){
			app.vidData.direction = -1;
		} else {
			app.vidData.direction =1;
		}
		
		var num = app.vidData.direction * app.vidData.speed;
		
		if(app.tw){
			app.tw.kill();
		}

		app.tw = TweenMax.to(app.vidData,1,{ time:"+="+num, ease: Power2.easeOut, onProgress:function(){ console.log("progress"); }, overwrite:true});
		app.mouse.oldPos = app.mouse.x;
	},
	/*--------------------------------------------------*/

	/*---------------------------------------------------
						RENDER
	----------------------------------------------------*/
	
	animate:function (){
		app.now = Date.now();
		app.delta = app.now - app.then;
		
		if (app.delta > app.interval) {
			
			if(app.debug){
				app.stats.update();
			}
			
			app.videoSeek();
			
			app.then = app.now - (app.delta % app.interval);
		}

		requestAnimationFrame(app.animate);
	},

	videoSeek:function(){
		
		app.vid.currentTime = app.vidData.time ;
		
		if (app.vidData.time < 0) {
			app.vidData.time = app.vidData.duration;
		}
		else if (app.vidData.time > app.vidData.duration) {
			app.vidData.time = 0;
		}

		app.moveHotSpot();
	}
	/*--------------------------------------------*/
};

window.onload = app.init;