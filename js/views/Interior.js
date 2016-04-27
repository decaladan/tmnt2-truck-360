Interior = function(container) {

	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.container = container;
	this.view;
	this.src; //VIDEO SOURCE BLOB
	this.ready = false;
	this.mouse = {};
	this.velocity = {};
	this.dispatcher = new Dispatcher();
	this.orientation = 0;
	this.rotationRight = 0.55;
	this.rotationLeft = 0.5;
	this.gammaDivider = 2500;
	this.deceleration = 0;
};

Interior.prototype = {

	constructor : Interior,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		this.addVideo();
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	
	intro:function() {
		
		if(Detectizr.os.name != "ios") this.videoTexture.video.play();
		app.soundManager.play("interior_panel_on");
		TweenMax.to(this.ambientLight,0.5,{delay:0.8,intensity:1});
    	TweenMax.fromTo(this.camera.position,1,{delay:0.8,z:1000,y:20},{y:0,z:60,onComplete:this.bindEvents.bind(this)});
	},

	outro : function(){
		app.soundManager.play("interior_panel_off");
		TweenMax.to(this.ambientLight,0.4,{delay:0.2,intensity:0});
    	TweenMax.to(this.camera.position,1,{delay:0.4,z:200,y:20,onComplete:this.hide.bind(this)});
	},

	

	hide : function(){
		this.unbindEvents();
		this.view.style.display = "none";
		this.dispatcher.dispatch("OUTRO_COMPLETE")
	},

	show : function(){
		this.view.style.display = "block";
		//this.resize();
		this.intro();
	},

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onMouseMove : function(event){

		this.mouse.x = ( (Detectizr.device.type == "desktop" ? event.clientX : event.targetTouches[0].pageX) / window.innerWidth ) * 2 - 1;
	  	this.mouse.y = - ( (Detectizr.device.type == "desktop" ? event.clientY : event.targetTouches[0].pageY) / window.innerHeight ) * 2 + 1; 
	  	var rotX = (214 * Math.PI/180) + (12 * (Math.PI/180) * this.mouse.x);
	  	var rotY =  (3 * (Math.PI/180) * this.mouse.y);
		if(this.mesh){
			TweenMax.to(this.mesh.rotation,2,{x:-rotY,y:rotX})
		}	
	},

	resize : function(){
		if(this.ready){
			this.calculateVisibleRegion();
			this.renderer.setSize( window.innerWidth, window.innerHeight );
			this.camera.aspect = window.innerWidth / window.innerHeight;
			console.log(this.camera.aspect)
			this.camera.updateProjectionMatrix();
	
			this.renderer.render(this.scene, this.camera);
		}
	},

	onVideoReady : function(){
		this.videoTexture.video.loop = true;
		this.initGL();
		this.addCurvedMesh();
		this.ready = true;
		this.resize();
		this.view.style.display = "none";
	
	},
	
	onClick : function(){
		this.outro();
	},
	
	onGyro : function(event){
		//TweenMax.to(this.camera.rotation,0.2,{y:-this.rotationLeft,overwrite:true})
		if(this.orientation === 0){
			this.velocity.x = - Math.round(event.gamma) / this.gammaDivider + this.deceleration;
		}else{
			this.velocity.x = - Math.round(event.beta) / this.gammaDivider + this.deceleration;
		}

		this.camera.rotation.y += this.velocity.x;
		
		if( this.camera.rotation.y > this.rotationRight  && ( this.velocity.x > 0 ) ){
			this.camera.rotation.y = this.rotationRight;
			this.deceleration = 0;
		}

		if( this.camera.rotation.y < -this.rotationLeft  && ( this.velocity.x < 0) ){
			this.camera.rotation.y = -this.rotationLeft;
			this.deceleration = 0;
		}
	},

	orientationchange : function(event){
		if(this.ready){
			this.orientation = window.orientation || 0 ;
			this.checkRotationLimits();
			this.resize();
		}
	},

	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	addVideo : function(){
		this.videoTexture = new Video5(this.src,settings.videoTypeOthers);
		this.videoTexture.dispatcher.addEventlistener("VIDEO_READY",this.onVideoReady.bind(this));
		this.videoTexture.init();
	},

	initGL : function(){
    	this.camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 0.1, 4000 );
		this.camera.position.z = 60;
		
		this.scene = new THREE.Scene();
		
		this.renderer = new THREE.WebGLRenderer( { antialias : true } );
		//this.renderer.setPixelRatio( window.devicePixelRatio );
		this.renderer.setSize( window.innerWidth, window.innerHeight );
		
		this.container.appendChild( this.renderer.domElement );
		this.view = this.renderer.domElement;

    	this.ambientLight = new THREE.AmbientLight( 0xffffff, 1)
    	this.ambientLight.intensity = 0.01
    	this.scene.add( this.ambientLight );
	},

	addCurvedMesh : function(){
		this.geometry = new THREE.SphereGeometry(300, 32, 16, 0, 2, 1, 1.2);

    	this.material = new THREE.MeshLambertMaterial({
        	color: 0xffffff,
        	wireframe: false,
        	side:2
    	});

    	this.texture = new THREE.VideoTexture( this.videoTexture.video );
		this.texture.minFilter = THREE.LinearFilter;
		this.texture.magFilter = THREE.LinearFilter;
		this.texture.format = THREE.RGBFormat;
		this.texture.needsUpdate = true;

		this.material.map = this.texture;
		this.material.map.needsUpdate = true;
		this.material.needsUpdate = true;

   		this.mesh = new THREE.Mesh(this.geometry, this.material);
   		this.mesh.rotation.y = 214 * Math.PI/180;
    	this.scene.add(this.mesh);

    	this.mesh.scale.set(1,1,1);

    	this.calculateVisibleRegion();
	},

	bindEvents:function(){
		this.eventClick = this.onClick.bind(this);
		this.container.addEventListener("click", this.eventClick, false);
		
		if(Detectizr.device.type == "desktop") {
			this.eventMove = this.onMouseMove.bind(this);
			this.container.addEventListener("mousemove", this.eventMove, false);
		}else{
			this.orientation = window.orientation || 0;
			this.checkRotationLimits();
			this.eventMove = this.onGyro.bind(this);
			window.addEventListener("deviceorientation", this.eventMove);
		}
	},
	
	unbindEvents : function(){
		if(Detectizr.device.type == "desktop") this.container.removeEventListener("mousemove", this.eventMove, false);
		else {
			window.removeEventListener("deviceorientation", this.eventMove);
			
		}
		this.container.removeEventListener("click", this.eventClick, false);
	},

	calculateVisibleRegion:function(){
		this.aspect = window.innerWidth / window.innerHeight;

		var vFOV = this.camera.fov * Math.PI / 180; 
		var GLheight = 2 * Math.tan( vFOV / 2 ) * this.camera.position.z;
		console.log(vFOV)

		var hFOV = 2 * Math.atan( Math.tan( vFOV / 2 ) * this.aspect );
		var GLwidth  = 2 * Math.tan( ( hFOV / 2 ) ) * this.camera.position.z;

 		var ratio;
 		var tm = 40;
 		if(GLheight < GLwidth){
 			ratio = GLheight * this.aspect;
 		}else{
 			tm = 40;
			ratio = GLwidth / this.aspect;
 		}
 		
		this.mesh.scale.x = 1 * (ratio / tm);
		this.mesh.scale.y = 1 * (ratio / tm);
		this.mesh.scale.z = 1 * (ratio / tm);
	},
	
	checkRotationLimits : function(){
		if(this.orientation == 0){
			this.rotationRight = 0.55;
			this.rotationLeft = 0.5;
		}else{
			this.rotationRight = 0.4;
			this.rotationLeft = 0.35;
		}
	},	
	
	render : function(){
		if(this.ready){
			if(Detectizr.os.name === "ios"){
				this.videoTexture.video.currentTime += 1/60;
				if(this.videoTexture.video.currentTime >= 6 ){
					this.videoTexture.video.currentTime = 0;
				} 
			}
			this.renderer.render(this.scene, this.camera);
		} 
	}

};


//old core gyro
//var changeV = this.velocity.y - this.velocity.oldy
		//if(changeV > 0.0005){
		//	this.velocity.direction = 0.001 * Math.round(event.beta ) / 20
		//}
		//if(changeV < -0.0005){
		//	this.velocity.direction = -0.001 * Math.round(event.beta) / 20
		//}
		

		//this.camera.rotation.x =  ((0.05 * Math.round(event.beta)) / 30)
		
	
			//if( this.camera.rotation.y > 0.55  && ( this.velocity.x > 0 ) ){
			//	this.camera.rotation.y = 0.55;
			//}
			//if( this.camera.rotation.y < -0.5  && ( this.velocity.x < 0) ){
			//	this.camera.rotation.y = -0.5;
			//}
			//if( this.camera.rotation.x > 0.1 && ( this.velocity.direction > 0 ) ){
			//	this.camera.rotation.x = 0.1;
			//	this.velocity.direction = 0;
			//}
			//if( this.camera.rotation.x < -0.1  && ( this.velocity.direction < 0 )  ){
			//	this.camera.rotation.x = -0.1;
			//	this.velocity.direction = 0;
			//}this.velocity.oldy = this.velocity.y;

