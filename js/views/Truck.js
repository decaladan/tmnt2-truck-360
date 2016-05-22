Truck = function(info,container) {

	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.container = container;
	this.info = info;
	this.mouse = {};
	this.mouse.x = 0;
	this.mouse.oldPos = 0;
	this.canPlay = true;
	this.mouseDown = false;
	this.animatingTo = false;
	this.videoAnimation = false;
	this.dispatcher = new Dispatcher();
	this.currentHotspotData = ""; //USE TO STORE HOTSPOT DATA WHEN AN ANIMATION IS TRIGGERED
	this.updating = true; //update hotspots
};

Truck.prototype = {

	constructor : Truck,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		this.info.time = 0.1;
		this.videoTexture = new Video5(this.src,settings.videoType);
		this.videoTexture.dispatcher.addEventlistener("VIDEO_READY",this.onVideoReady.bind(this));
		this.videoTexture.init();
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	
	getVideoData:function(){
		var obj = {};
		if(this.aspect > 1){
			obj.width = window.innerWidth / this.info.width;
			obj.height = obj.width/2;
			obj.top  =0 //- (window.innerWidth - window.innerHeight) / 2;
			obj.left = 0;
		}else{
			obj.height = window.innerHeight / this.info.height;
			obj.width = obj.height ;
			obj.top  = 0;
			obj.left =  - (window.innerHeight - window.innerWidth) / 2;
		}
		obj.fps = this.info.fps;

		return obj;
	},

	bindEvents:function(){
		this.animatingTo = false;
		this.eventDown = this.onMouseDown.bind(this);
		this.eventUp = this.onMouseUp.bind(this);
		this.eventMove = this.onMouseMove.bind(this);
		
		this.container.addEventListener((Detectizr.device.type == "desktop" ? "mousemove" : "touchmove"), this.eventMove, false);
		this.container.addEventListener((Detectizr.device.type == "desktop" ? "mousedown" : "touchstart"), this.eventDown, false);
		this.container.addEventListener((Detectizr.device.type == "desktop" ? "mouseup" : "touchend"), this.eventUp, false);
	},

	unBindEvents:function(){
		this.container.removeEventListener((Detectizr.device.type == "desktop" ? "mousemove" : "touchmove"), this.eventMove, false);
		this.container.removeEventListener((Detectizr.device.type == "desktop" ? "mousedown" : "touchstart"), this.eventDown, false);
		this.container.removeEventListener((Detectizr.device.type == "desktop" ? "mouseup" : "touchend"), this.eventUp, false);
	},

	playTo:function(data,action){


		this.currentHotspotData = data;
		var time = data.timeStart / settings.videoData.fps;

		// action is a function name
		// showAnimation -> play animation with new texture =)
		// bindEvents -> No animations just tween to the position (maybe for nav)
		if(time != this.video.currentTime){
			this.animatingTo = true;
			this.unBindEvents();
			var obj = this.calculateDistances(time);
			var value1 = obj.value1;
			var value2 = obj.value2;
			var tweenTime = null;
			var myObject = null;
			if( Math.abs(value1) < Math.abs(value2) ) {
				tweenTime = Math.abs( (value1 * this.info.animateToTime) / this.info.duration); //
				myObject = {
					value:0, to:value1, start:this.video.currentTime
				};
				if((action == "showAnimation")&&(Detectizr.os.name == "android")) {
						this.showAnimation();
						return
				}
				TweenMax.to(myObject,tweenTime,{ value: Math.abs(value1), ease: Power2.easeOut,
				onUpdate:function(v){
					this.info.time = v.target.start - (v.target.value / v.target.to) * v.target.to;
					if(this.info.time < 0){
						this.info.time = ((this.info.duration) - (v.target.value / v.target.to) * v.target.to) + v.target.start;
					}
	
				}.bind(this),
				onUpdateParams:["{self}"],
				onComplete:this[action].bind(this)});
			}
			else {
				tweenTime = Math.abs((value2 * this.info.animateToTime) / this.info.duration );
				myObject = {
					value:0, to:value2, start:this.video.currentTime
				};
				if((action == "showAnimation") && (Detectizr.os.name == "android")) {
						this.showAnimation();
					return
				}
				TweenMax.to(myObject,tweenTime,{ value:value2, ease: Power2.easeOut,
					onUpdate:function(v){
						this.info.time  = v.target.start  + (v.target.value/v.target.to) *  v.target.to;
						if(this.info.time > this.info.duration){
							this.info.time =((v.target.value/v.target.to) * v.target.to) - (this.info.duration - v.target.start);
						}
					}.bind(this),
					onUpdateParams:["{self}"],
					onComplete:this[action].bind(this)});
			}
		}
		else{
			this.animatingTo = false;
		}
	},

	show : function() {
        this.view.style.display = "block";
    },

    hide : function(){
        this.view.style.display = "none";
    },
    
	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/

	onMouseDown:function(event){
		this.container.classList.add("container-drag");
		this.mouseDown = true;
		this.canPlay = true;
		if(this.stopTween){
			this.stopTween.kill();
		}
		if(Detectizr.device.type === "mobile"){
			$(".logo").css("display","none");
		}
	},

	onMouseUp:function(event){
		this.mouseDown = false;
		this.container.classList.remove("container-drag");
	},


	onMouseMove:function(event){
		event.preventDefault();
		if(this.mouseDown){
			this.mouse.x = ((Detectizr.device.type == "desktop" ? event.clientX :event.targetTouches[0].pageX) / window.innerWidth );
			this.setVideoDirection();
		}
	},

	resize:function(){
		if(this.ready){
			this.calculateVisibleRegion();
			this.renderer.setSize(window.innerWidth, window.innerHeight);
			this.camera.aspect = window.innerWidth / window.innerHeight;
			this.camera.updateProjectionMatrix();
			this.renderer.render(this.scene, this.camera);
		}
	},

	orientationchange : function(){
		if(this.ready) this.resize();
	},
	
	onVideoReady:function(){
		console.log("video truck is ready");
		this.ready = true;
		this.video = this.videoTexture.video;
		if (THREE.noVideoTextureSupport) this.video.currentTime = 0.2;
		this.initGL();
		this.bindEvents();
		this.dispatcher.dispatch("VIDEO_READY");

	},

	onAnimationVideoReady : function(event){
		this.scene.add(this.animationPlane);
		this.scene.remove(this.planeMesh);
		this.calculateVisibleRegion();
		this.videoAnimation = true;
		app.soundManager.play(this.currentHotspotData.sound);
		( (THREE.noVideoTextureSupport) ? this.animationPlane.material.map.video.play(): this.animationPlane.material.map.image.play() )
	},

	onAnimationVideoEnded : function(){
		this.scene.add(this.planeMesh);
		this.removeAnimationPlane();
		this.renderer.render(this.scene, this.camera);

		this.videoAnimation = false;
		this.bindEvents();
		this.dispatcher.dispatch("ANIMATION_COMPLETE");

	},
	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	initGL:function(){
		this.camera = new THREE.PerspectiveCamera( this.info.lensSize, window.innerWidth / window.innerHeight, this.info.cameraNear, this.info.cameraFar );
		this.camera.position.z = this.info.cameraDistance;

		this.scene = new THREE.Scene();
		
		this.renderer = new THREE.WebGLRenderer( { antialias: false } );
		// this.renderer.setPixelRatio( window.devicePixelRatio );
		this.renderer.setSize( window.innerWidth, window.innerHeight );
		
		this.container.appendChild( this.renderer.domElement );
		this.view = this.renderer.domElement;

		this.mainTexture = this.createVidTexture(this.video);
		this.planeMesh = this.createVideoPlane(this.mainTexture);
		this.scene.add(this.planeMesh);


		this.calculateVisibleRegion();

		this.resize();
	},
	
	createVidTexture : function(video){
		var texture = new THREE.VideoTexture( video,720,720 );
		texture.minFilter = THREE.LinearFilter;
		texture.magFilter = THREE.LinearFilter;
		texture.format = THREE.RGBFormat;
		texture.needsUpdate = true;
		return texture;
	},
	
	createVideoPlane : function(texture){
		var planeGeo = new THREE.PlaneBufferGeometry( this.info.meshSize,this.info.meshSize );
		var vidMat = new THREE.MeshBasicMaterial( { color: 0xffffff,map: texture } );
		vidMat.needsUpdate = true;
	
		var planeMesh = new THREE.Mesh( planeGeo, vidMat );
		return planeMesh;
	},

	calculateDistances:function(time){
		var  vals = {};
		if( time > this.video.currentTime){
			vals.value2 = time - this.video.currentTime;
			vals.value1 = (this.info.duration - time) + this.video.currentTime;
		}else{
			vals.value1 = time - this.video.currentTime;
			vals.value2 = (this.info.duration - this.video.currentTime) + time;
		}
		return  vals;
	},
	
	calculateVisibleRegion:function(){
		this.aspect = window.innerWidth / window.innerHeight;

		var vFOV = this.camera.fov * Math.PI / 180;
		var GLheight = 2 * Math.tan( vFOV / 2 ) * this.info.cameraDistance;

		var hFOV = 2 * Math.atan( Math.tan( vFOV / 2 ) * this.aspect );
		var GLwidth  = 2 * Math.tan( ( hFOV / 2 ) ) * this.info.cameraDistance;

		var ratio;
		if(GLheight < GLwidth){
			ratio = GLheight * this.aspect;
		}else{
			ratio = GLwidth / this.aspect;
		}

		this.planeMesh.scale.y = (ratio / this.info.meshSize);
		this.planeMesh.scale.x = (ratio / this.info.meshSize);
		if(this.animationPlane){
			this.animationPlane.scale.y = (ratio / this.info.meshSize);
			this.animationPlane.scale.x = (ratio / this.info.meshSize);
		}
	},

	setVideoDirection:function(){
		if(this.mouse.x < this.mouse.oldPos){
			this.info.direction = 1;
		}

		else{
			this.info.direction = -1;
		}

		var num = this.info.direction * this.info.speed;

		if(this.timeTween){
			this.timeTween.kill();
		}

		this.timeTween = TweenMax.to(this.info,this.info.vidEaseTime,{ time:"+=" + num, ease: Power2.easeOut, overwrite:true });
		this.mouse.oldPos = this.mouse.x;
	},
	

	
	showAnimation : function(){
		if(this.animationPlane) this.removeAnimationPlane();
		//timeStart
		//timeEnd

		var vid = new Video5(app.preloader.getAsset(this.currentHotspotData.video).src,"video/mp4");
		vid.dispatcher.addEventlistener("VIDEO_READY",this.onAnimationVideoReady.bind(this));
		vid.dispatcher.addEventlistener("VIDEO_END",this.onAnimationVideoEnded.bind(this));
		this.video.currentTime = this.currentHotspotData.timeEnd / settings.videoData.fps ;
		this.info.time  = this.currentHotspotData.timeEnd / settings.videoData.fps  ;
	//	vid.autoPlay = true;
		if(Detectizr.os.name === "android") vid.hack = false;
		vid.init();
		var texture = this.createVidTexture(vid.video);
		this.animationPlane = this.createVideoPlane(texture);

		
	},

	removeAnimationPlane : function(){
		this.animationPlane.material.map.dispose();
		this.animationPlane.material.dispose();
		this.scene.remove(this.animationPlane);
	},

	render:function(){
		//////////////////////////////////////////
		//ONLY WHEN PLAYING TRUCK ANIMATION
		if(this.videoAnimation){
			if(Detectizr.os.name === "ios"){
				this.animationPlane.material.map.image.currentTime += 1/60;
				if(this.animationPlane.material.map.image.currentTime >= this.currentHotspotData.animationEndTime) this.onAnimationVideoEnded();
			}
			this.renderer.render(this.scene, this.camera);
			return;
		}

		//////////////////////////////////////////
		//TRUCK ROTATION NO ANIMS
	
		if(this.info.time < 0){
			this.info.time = this.info.duration;
			TweenMax.set("#minimap-truck",{rotation:360});
		}
		else{
			if (this.info.time > this.info.duration){
				this.info.time = 0;
				TweenMax.set("#minimap-truck",{rotation:0})
			}
		}
		var angle = 360*(this.video.currentTime/this.info.duration);
		TweenMax.set("#minimap-truck",{rotation:angle})
		if(this.canPlay){
			if (Number(this.video.currentTime.toString().match(/^\d+(?:\.\d{0,5})?/)) === Number(this.info.time.toString().match(/^\d+(?:\.\d{0,5})?/))){
				return;
			}
			this.video.currentTime = this.info.time;
			console.log(this.video.currentTime)
			this.renderer.render(this.scene, this.camera);
		}

		
	}

};

