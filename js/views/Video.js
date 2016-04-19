Video = function(info,container) {

	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.container = container;
	this.info = info;
	this.view;
	this.mp4Src;
	this.webmSrc;

	this.mouse = {};
	this.mouse.x = 0;
	this.mouse.oldPos = 0;
	this.canPlay = true;
	this.mouseDown = false;
	this.animatingTo = false;
	this.dispatcher = new Dispatcher();
};

Video.prototype = {

    constructor : Video,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		this.addVideo();
		this.initGL()
    	this.bindEvents();
	},

    /*---------------------------------------------------
        SUPPOSED PUBLIC METHODS
    --------------------------------------------------*/
    
    getVideoData:function(){
    	var obj = {};
    	if(this.aspect > 1){
    		obj.width = window.innerWidth / this.info.width;
    		obj.height = obj.width;
    		obj.top  = - (window.innerWidth - window.innerHeight) / 2;
    		obj.left = 0;
		}else{
			obj.height = window.innerHeight / this.info.width;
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
  		
  		this.view.addEventListener((Detectizr.device.type == "desktop" ? "mousemove" : "touchmove"), this.eventMove, false);
        this.view.addEventListener((Detectizr.device.type == "desktop" ? "mousedown" : "touchstart"), this.eventDown, false);
        this.view.addEventListener((Detectizr.device.type == "desktop" ? "mouseup" : "touchend"), this.eventUp, false);
	},

    unBindEvents:function(){
    	this.view.removeEventListener((Detectizr.device.type == "desktop" ? "mousemove" : "touchmove"), this.eventMove, false);
        this.view.removeEventListener((Detectizr.device.type == "desktop" ? "mousedown" : "touchstart"), this.eventDown, false);
        this.view.removeEventListener((Detectizr.device.type == "desktop" ? "mouseup" : "touchend"), this.eventUp, false);
	},

	playTo:function(time){
		if(time != this.video.currentTime){
			this.animatingTo = true;
			this.unBindEvents();
			var obj = this.calculateDistances(time);
			var value1 = obj.value1;
			var value2 = obj.value2;

			if( Math.abs(value1) < Math.abs(value2) ) {
			var tweenTime = Math.abs( (value1 * this.info.animateToTime) / this.info.duration); //
				var myObject = { 
					value:0, to:value1, start:this.video.currentTime
				};
	
				TweenMax.to(myObject,tweenTime,{ value: Math.abs(value1), ease: Power2.easeOut,
				onUpdate:function(v){
					this.info.time = v.target.start - (v.target.value / v.target.to) * v.target.to;
					if(this.info.time < 0){
						this.info.time = ((this.info.duration) - (v.target.value / v.target.to) * v.target.to) + v.target.start
					}
	
				}.bind(this), 
				onUpdateParams:["{self}"],
				onComplete:this.bindEvents.bind(this)});	
			}
			else {
				var tweenTime = Math.abs((value2 * this.info.animateToTime) / this.info.duration );
				var myObject = { 
					value:0, to:value2, start:this.video.currentTime
				};
	
				TweenMax.to(myObject,tweenTime,{ value:value2, ease: Power2.easeOut,
					onUpdate:function(v){
						this.info.time  = v.target.start  + (v.target.value/v.target.to) *  v.target.to 
						if(this.info.time > this.info.duration){
							this.info.time =((v.target.value/v.target.to) * v.target.to) - (this.info.duration - v.target.start) 
						}
					}.bind(this),
					onUpdateParams:["{self}"],
					onComplete:this.bindEvents.bind(this)});
			}
		}
		else{
			this.animatingTo = false;
		}
	},

    /*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/

	onMouseDown:function(event){
        this.mouseDown = true;
        this.canPlay = true;
        if(this.stopTween){
        	this.stopTween.kill();
        }
    },

    onMouseUp:function(event){
    	this.mouseDown = false;
 	},


    onMouseMove:function(event){
    	if(this.mouseDown){
			this.mouse.x = ((Detectizr.device.type == "desktop" ? event.clientX :event.targetTouches[0].pageX) / window.innerWidth );
            this.setVideoDirection();
        }
    },

    resize:function(){
		this.calculateVisibleRegion();
    	this.renderer.setSize(window.innerWidth, window.innerHeight);
    	this.camera.aspect = window.innerWidth / window.innerHeight;
    	this.camera.updateProjectionMatrix();
    },

    onVideoReady:function(){
    	this.dispatcher.dispatch("VIDEO_READY");
    },

   	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	addVideo:function(){
		this.video =  document.createElement("video");
		this.video.oncanplay = this.onVideoReady.bind(this);
		
		this.video.className = this.info.class;
        this.video.id = this.info.id;

		this.video.appendChild(this.addSource(this.webmSrc,"video/webm;"));
		this.video.appendChild(this.addSource(this.mp4Src,"video/mp4;"));
		
		this.videoHack();
	},

	addSource:function(src,type){
		var source = document.createElement("source"); 
		source.type = type;
		source.src = src ;
		return source; 
    },
    
    videoHack:function(){
		if(Detectizr.device.type != "desktop"){
			this.video.load();
			this.video.play();
			if(Detectizr.device.model == "iphone"){
				this.video.pause();
				this.video.currentTime = 0;
			}else{
				TweenMax.delayedCall(0.3,function(){
					this.video.currentTime = 0;
					this.video.pause();}.bind(this)
				);
			}			
		}
    },

    initGL:function(){
    	this.camera = new THREE.PerspectiveCamera( this.info.lensSize, window.innerWidth / window.innerHeight, this.info.cameraNear, this.info.cameraFar );
		this.camera.position.z = this.info.cameraDistance;

		this.scene = new THREE.Scene();
		
		this.renderer = new THREE.WebGLRenderer( { antialias: false } );
		this.renderer.setPixelRatio( window.devicePixelRatio );
		this.renderer.setSize( window.innerWidth, window.innerHeight );
		
		this.container.appendChild( this.renderer.domElement );
		this.view = this.renderer.domElement;

		this.addVideoPlane();


    	this.calculateVisibleRegion();

		this.resize();
    },
    
    addVideoPlane:function(){
    	if(this.planeMesh) this.destoyMesh();
    	this.texture = new THREE.VideoTexture( this.video );
		this.texture.minFilter = THREE.LinearFilter;
		this.texture.magFilter = THREE.LinearFilter;
		this.texture.format = THREE.RGBFormat;
		this.texture.needsUpdate = true;

		var planeGeo = new THREE.PlaneBufferGeometry( this.info.meshSize,this.info.meshSize );
   		var vidMat = new THREE.MeshBasicMaterial( { color: 0xffffff,map:this.texture } );
   		vidMat.needsUpdate = true;
    
    	this.planeMesh = new THREE.Mesh( planeGeo, vidMat );
    	this.scene.add(this.planeMesh);
    },
    
    destoyMesh:function(){
    	var oldTime = this.video.currentTime
    	this.video = null
    	this.scene.remove(this.planeMesh);
    	this.planeMesh.material.map.dispose();
    	this.planeMesh.material.dispose();
		this.video =""
    	this.video.currentTime = oldTime;
    	
    	this.planeMesh = null
    	this.addVideo();

    	this.addVideoPlane();
    	this.video.currentTime = oldTime
		this.calculateVisibleRegion();
		this.resize();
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
	},

    setVideoDirection:function(){
		if(this.mouse.x < this.mouse.oldPos){
			this.info.direction = 1;
		}

        else{
			this.info.direction = -1 ;        	
        }  

		var num = this.info.direction * this.info.speed;

       	if(this.timeTween){
			this.timeTween.kill();       		
       	}

       	this.timeTween = TweenMax.to(this.info,this.info.vidEaseTime,{ time:"+=" + num, ease: Power2.easeOut, overwrite:true });	

		this.mouse.oldPos = this.mouse.x;
	},
	
	render:function(){
		//this.info.time+=0.06
		if(this.canPlay &&(this.planeMesh)){

			if (this.video.currentTime != this.info.time ) this.video.currentTime = this.info.time;
			if(this.info.time < 0){
				this.info.time = this.info.duration;
			}
			else{
				if (this.info.time > this.info.duration){
					this.info.time = 0;
				} 
			}
		}

		this.renderer.render(this.scene, this.camera);
	}

};

