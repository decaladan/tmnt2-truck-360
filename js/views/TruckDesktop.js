TruckDesktop = function(info,container) {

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
	this.velocity = 0;
	this.decayTween = null;
};

TruckDesktop.prototype = {

	constructor : TruckDesktop,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		this.ready = true;
		this.info.time = 0;
		this.initGL();
		this.bindEvents();
		TweenMax.delayedCall(2,function(){this.dispatcher.dispatch("VIDEO_READY")}.bind(this));
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	
	getVideoData:function(){
		var obj = {};
		if(this.aspect > 1){
			obj.width = window.innerWidth / this.info.width;
			var dif = window.innerHeight -  (window.innerWidth  * 0.5) 
			obj.height = window.innerHeight / this.info.height; ;
			obj.top  =  dif/2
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
		if(time != this.info.time){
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
					value:0, to:value1, start:this.info.time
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
					value:0, to:value2, start:this.info.time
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
			if(!this.animatingTo){
				this.unBindEvents();
				this.showAnimation();

			} 
			else this.animatingTo = false;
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
		this.velocity = 0;
		this.mouse.lastX = (Detectizr.device.type == "desktop" ? event.clientX : event.targetTouches[0].pageX);
		if(this.decayTween){
			this.decayTween.kill();
		}
		if(this.timeTween){
			this.timeTween.kill();
		}
	},

	onMouseUp:function(event){
		this.mouseDown = false;
		this.container.classList.remove("container-drag");
		// inertia: decay the velocity smoothly to zero
		if(Math.abs(this.velocity) > 0.005){
			var self = this;
			this.decayTween = TweenMax.to(self, 1.2, {
				velocity: 0,
				ease: Power3.easeOut,
				onUpdate: function(){
					self.info.time += self.velocity;
				}
			});
		}
	},


	onMouseMove:function(event){
		event.preventDefault();
		if(this.mouseDown){
			var currentX = (Detectizr.device.type == "desktop" ? event.clientX : event.targetTouches[0].pageX);
			var dx = (currentX - this.mouse.lastX) / window.innerWidth;
			this.mouse.lastX = currentX;
			// velocity based on actual drag distance, scaled by sensitivity
			this.velocity = -dx * 12;
			this.info.time += this.velocity;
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

	onAnimationVideoReady : function(event){
		this.scene.add(this.animationPlane);
		this.scene.remove(this.planeMesh);
		this.calculateVisibleRegion();
		this.videoAnimation = true;
		//app.soundManager.play(this.currentHotspotData.sound);
		var v = (THREE.noVideoTextureSupport) ? this.animationPlane.material.map.video : this.animationPlane.material.map.image;
		var p = v.play(); if (p !== undefined) p.catch(function(e){ console.log('animation autoplay prevented'); });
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

		this.dataTexture = this.createDataTexture()

		this.planeMesh = this.createVideoPlane(this.dataTexture);
		this.scene.add(this.planeMesh);


		this.calculateVisibleRegion();

		this.resize();
	},
	createDataTexture : function(){
		var texture = new THREE.DataTexture( app.preloader.textures[0],1024,512,THREE.RGBAFormat );
		texture.minFilter = THREE.NearestFilter;
		texture.magFilter = THREE.NearestFilter;
		texture.flipY = true;
		//texture.format = THREE.RGBFormat;
		texture.needsUpdate = true;
		return texture;
	},

	createVidTexture : function(video){
		var texture = new THREE.VideoTexture( video,1280,720 );
		texture.minFilter = THREE.LinearFilter;
		texture.magFilter = THREE.LinearFilter;

		texture.format = THREE.RGBFormat;
		texture.needsUpdate = true;
		return texture;
	},
	
	createVideoPlane : function(texture){
		var planeGeo = new THREE.PlaneBufferGeometry( this.info.meshSize,this.info.meshSize);
		var vidMat = new THREE.MeshBasicMaterial( { color: 0xffffff,map: texture } );
		vidMat.needsUpdate = true;
	
		var planeMesh = new THREE.Mesh( planeGeo, vidMat );
		return planeMesh;
	},

	calculateDistances:function(time){
		var  vals = {};
		if( time > this.info.time){
			vals.value2 = time - this.info.time;
			vals.value1 = (this.info.duration - time) + this.info.time;
		}else{
			vals.value1 = time - this.info.time;
			vals.value2 = (this.info.duration - this.info.time) + time;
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

		this.planeMesh.scale.y = (ratio / this.info.meshSize*0.5);
		this.planeMesh.scale.x = (ratio / this.info.meshSize);

		if(this.animationPlane){
			this.animationPlane.scale.y = (ratio / this.info.meshSize*0.5);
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
		this.info.time = this.currentHotspotData.timeEnd / settings.videoData.fps ;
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
			this.renderer.render(this.scene, this.camera);
			return;
		}

		//////////////////////////////////////////
		//TRUCK ROTATION NO ANIMS
		//	this.cameraHover();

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
		var angle = 360*(this.info.time/this.info.duration);
		TweenMax.set("#minimap-truck",{rotation:angle})
		if(this.canPlay){
			var pos = Math.round(this.info.time*24)
			if(pos < 0) pos = 0;
			if(pos >= app.preloader.textures.length) pos = app.preloader.textures.length - 1;
			if(app.preloader.textures[pos]!=null){
				if(this.dataTexture.image.data != app.preloader.textures[pos]){
					this.dataTexture.image.data = app.preloader.textures[pos];
					this.dataTexture.needsUpdate = true;
					this.updating = true;
				}
			}
			this.renderer.render(this.scene, this.camera);
		}

		
	},
	cameraHover : function (){
		this.cameraHoverCounter += 0.01;
		//this.camera.position.x = (2 * Math.sin(this.cameraHoverCounter));
		this.camera.position.z = this.info.cameraDistance + (1 + (1 * Math.cos(this.cameraHoverCounter)));
	}

};

