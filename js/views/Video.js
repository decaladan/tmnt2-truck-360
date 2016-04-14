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
	this.canPlay = false;
	this.mouseDown = false;
};

Video.prototype = {

    constructor : Video,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
    
    init:function(){
    	this.view = this.addVideo()
        

		if(this.container) {
			this.container.appendChild(this.view);
		}

		if(Detectizr.device.type != "desktop"){
			this.view.load();
			this.view.play();
			this.view.pause();
		}
		
		this.bindEvents();
	},
	
	initGL:function(){
		this.view = this.addVideo();
		if(Detectizr.device.type != "desktop"){
			if(Detectizr.device.model == "iphone"){
				this.view.load();
				this.view.play();
				this.view.pause()
			}else{
				this.view.load();
				this.view.play();
				TweenMax.delayedCall(0.3,function(){this.view.currentTime=0;this.view.pause();}.bind(this));
			}			
			
			//TweenMax.delayedCall(1,function(){this.view.pause()}.bind(this))
		}
		
		this.camera = new THREE.PerspectiveCamera( 50, window.innerWidth / window.innerHeight, 1, 100 );
		this.camera.position.z = 100;

		this.scene = new THREE.Scene();
		
		this.renderer = new THREE.WebGLRenderer( { antialias: false } );
		this.renderer.setPixelRatio( window.devicePixelRatio );
		this.renderer.setSize( window.innerWidth, window.innerHeight );
		
		this.container.appendChild( this.renderer.domElement );
		
		this.texture = new THREE.VideoTexture( this.view );
		this.texture.minFilter = THREE.LinearFilter;
		this.texture.magFilter = THREE.LinearFilter;
		this.texture.format = THREE.RGBFormat;
		this.texture.needsUpdate = true;
		var planeGeo = new THREE.PlaneBufferGeometry( 100,100 );
   		var vidMat = new THREE.MeshBasicMaterial( { color: 0xffffff,map:this.texture } );
   		vidMat.needsUpdate = true;
    
    	this.planeMesh = new THREE.Mesh( planeGeo, vidMat );
    	this.scene.add(this.planeMesh);
    	this.calculateVisibleRegion()
    	this.bindEvents();
	},

	calculateVisibleRegion:function(){
		var aspect = window.innerWidth / window.innerHeight;

		var vFOV = this.camera.fov * Math.PI / 180; 
		var GLheight = 2 * Math.tan( vFOV / 2 ) * 100;

		var hFOV = 2 * Math.atan( Math.tan( vFOV / 2 ) * aspect );
		var GLwidth  = 2 * Math.tan( ( hFOV / 2 ) ) * 100;

		console.log("height--"+ GLheight)
		console.log("width--"+ GLwidth)
		console.log("aspect--"+ aspect)
 		var ratio;
 		if(GLheight<GLwidth){
 			ratio = GLheight * aspect;
 			console.log("wider"+ ratio)
 		}else{
			ratio = GLwidth / aspect;
 			console.log("higher"+ ratio)
 		}

		this.planeMesh.scale.y = (ratio/100)
		this.planeMesh.scale.x = (ratio/100)
	},

	initPixi:function(){

	},

    bindEvents:function(){
    	if(Detectizr.device.type == "desktop"){

			this.eventDown = this.onMouseDown.bind(this);
			this.eventMove = this.onMouseMove.bind(this);
			this.eventUp = this.onMouseUp.bind(this);

			this.container.addEventListener('mousemove', this.eventMove, false);
        	this.container.addEventListener('mousedown', this.eventDown, false);
        	this.container.addEventListener('mouseup', this.eventUp, false);
		}else{
			//this.view.addEventListener('click', app.onTab.bind(this), false);

			this.eventDown = this.onTouchStart.bind(this);
			this.eventMove = this.onTouchMove.bind(this);
			this.eventUp = this.onTouchEnd.bind(this);

 			this.container.addEventListener('touchstart',this.eventDown, false); 
 			this.container.addEventListener('touchmove',this.eventMove, false);
 			this.container.addEventListener('touchend',this.eventUp, false);
		}
    },

    unBindEvents:function(){
		this.container.removeEventListener('mousemove',this.eventMove, false);
        this.container.removeEventListener('mousedown', this.eventDown, false);
        this.container.removeEventListener('mouseup', this.eventUp, false);
    },
    
    getVideoData:function(){
    	var obj = {};
    	obj.top = this.view.getBoundingClientRect().top;
		obj.left = this.view.getBoundingClientRect().left;
    	obj.width = this.view.offsetWidth/this.info.width;
    	obj.height = this.view.offsetHeight/this.info.height;
    	obj.fps = this.info.fps;
    	return obj;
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
        var distance = this.info.speed * this.info.direction * 2
        this.stopTween = TweenMax.to(this.info,this.info.stopTime,{ time:"+="+distance, ease: Power2.easeOut, overwrite:true,onComplete:function(){
        	 this.canPlay = false
        }.bind(this) });
        
    },

    onMouseMove:function(event){
       	if(this.mouseDown){
			this.mouse.x = (event.clientX / window.innerWidth );
            this.setVideoDirection();
        }
    },
    
    onTouchStart:function (event) {
		this.mouseDown = true;
		this.canPlay = true;
		if(this.stopTween){
			this.stopTween.kill();
		}
    },

    onTouchMove:function (event) {
    	this.mouse.x = (event.targetTouches[0].pageX / window.innerWidth );
    	this.setVideoDirection();
    },
    
    onTouchEnd:function (event) {
    	this.mouseDown = false;
        this.stopTween = TweenMax.delayedCall(3,function(){ alert("calls");this.canPlay = false }.bind(this));
    },


   	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	addVideo:function(){
		var vid = document.createElement("video");

        vid.className = this.info.class;
        vid.id = this.info.id;

		vid.appendChild(this.addSource(this.webmSrc,"video/webm;"));
		vid.appendChild(this.addSource(this.mp4Src,"video/mp4;"));
		return vid;
	},

	addSource:function(src,type){
		var source = document.createElement("source"); 
		source.type = type;
		source.src = src ;
		return source; 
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

       	this.timeTween = TweenMax.to(this.info,this.info.vidEaseTime,{ time:"+="+num, ease: Power2.easeOut, overwrite:true });	

		this.mouse.oldPos = this.mouse.x;
	},
	
	renderGL:function(){
		if(this.canPlay){
			this.view.currentTime = this.info.time;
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
	},

	render:function(){
		if(this.canPlay){
			this.view.currentTime = this.info.time;
			if(this.info.time < 0){
				this.info.time = this.info.duration;
			}
			else{
				if (this.info.time > this.info.duration){
					this.info.time = 0;
				} 
			}
		}
	}
};

