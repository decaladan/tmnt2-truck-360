Interior = function(sections,container) {

	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.container = container;
	this.sections = sections;
	


	this.ready = false;
	this.mouse = {};
	this.velocity = {};
	this.dispatcher = new Dispatcher();
	this.orientation = 0;
	this.canHover = false;
	this.cameraHoverCounter = 0;

	this.currentMesh = "" //REFERENCE FOR UPDATING MESH IT COULD BE MESHA OR MESHB.
};

Interior.prototype = {

	constructor : Interior,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		//CODED THIS TO ADD MENU AND EXIT BUTTON BY CODE WE CAN DO THIS ON THE HTML
		this.sections.forEach(this.addHotspotMenuButton.bind(this));
		////////////////////////////
		
		this.initGL();
		this.initCurvedMeshes();
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	showSection : function(sectionIndex){
		if(!this.ready){
			this.addTextures();
		}
		//this.view.style.display = "block";
		//
		//this.currentMesh = this.meshFront;
		//TweenMax.to(this.ambientLight,0.2,{intensity:0});
		//
		//switch( this.sections[sectionIndex].type ){
		//	case "video" : this.setVideoOnMesh(this.sections[sectionIndex]); break;
		//	case "image" : alert("image"); break;
		//}
	},

	intro:function() {
		if(this.comingFromOutside){
			app.soundManager.play("interior_panel_on");
			TweenMax.fromTo(this.camera.position,1,{delay:0.8,z:1000,y:20},{ y:0, z:60 ,onComplete : this.onIntroCompleted.bind(this) });
		}
		//if(Detectizr.os.name != "ios") this.videoTexture.video.play();
		
		TweenMax.to(this.ambientLight,0.5,{delay:0.8,intensity:1});
	},
	
	onIntroCompleted : function(){
		if(this.comingFromOutside){
			this.bindEvents();
			this.comingFromOutside = false;
		}
		this.canHover = true;
	},

	outro : function(){
		this.canHover = false;
		app.soundManager.play("interior_panel_off");
		TweenMax.to(this.ambientLight,0.4,{delay:0.2,intensity:0});
		TweenMax.to(this.camera.position,1,{delay:0.4,z:200,y:20,onComplete:this.hide.bind(this)});
	},

	hide : function(){
		this.unbindEvents();
		this.view.style.display = "none";
		this.dispatcher.dispatch("OUTRO_COMPLETE");
	},

	show : function(){
		this.view.style.display = "block";
		this.intro();
	},

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	
	onNavClick : function(event){
		console.log(event.target.getAttribute("data-index"))
		if (event.target.getAttribute("data-index") == 3){
			this.outro();
		}else{
			//TweenMax.to(this.camera.rotation,0.1,{y:30*Math.PI/180})
			this.showSection( event.target.getAttribute("data-index") );
		}
	},

	onMouseMove : function(event){
		event.preventDefault();
		this.mouse.x = ( (Detectizr.device.type == "desktop" ? event.clientX : event.targetTouches[0].pageX) / window.innerWidth ) * 2 - 1;
		this.mouse.y = - ( (Detectizr.device.type == "desktop" ? event.clientY : event.targetTouches[0].pageY) / window.innerHeight ) * 2 + 1;
		var rotX = (214 * Math.PI/180) + (12 * (Math.PI/180) * this.mouse.x);
		var rotY =  (3 * (Math.PI/180) * this.mouse.y);
	
		TweenMax.to(this.meshFront.rotation,2, { x: -rotY, y: rotX });
		TweenMax.to(this.meshBack.rotation,2, { x: -rotY, y: rotX });
		
	},

	resize : function(){
		if(this.ready){
			this.calculateVisibleRegion();
			this.renderer.setSize( window.innerWidth, window.innerHeight );
			this.camera.aspect = window.innerWidth / window.innerHeight;
			this.camera.updateProjectionMatrix();
			this.renderer.render(this.scene, this.camera);
		}
	},

	onVideoReady : function(event,data){
		data.mesh.material.map = this.addTexture(data.video);
		data.mesh.material.map.needsUpdate = true;
		data.mesh.material.needsUpdate = true;
//
		data.mesh.material.map.image.play();
		data.mesh.material.map.isVideo = true;
		data.mesh.material.map.ready = true;
		this.intro();
		this.ready = true;
	},
	
	onClick : function(){
		this.outro();
	},
	
	orientationchange : function(event){
		if(this.ready){
			this.orientation = window.orientation || 0 ;
			this.resize();
		}
	},

	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	addHotspotMenuButton:function(element, index){
        var btn = document.createElement("li");
        btn.className = element.navBtnClass;
        btn.setAttribute('data-index', index);
        btn.addEventListener("click",this.onNavClick.bind(this));
        document.getElementById("interiorNav").appendChild(btn);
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
		this.view.style.display = "none";

		this.ambientLight = new THREE.AmbientLight( 0xffffff, 1);
		this.ambientLight.intensity = 0.01;
		this.scene.add( this.ambientLight );
	},
	
	initCurvedMeshes : function(){
		// CREATE TO MESH THAT SHARE GEOMETRY TO SWAP SECTIONS ------
		this.geometry = new THREE.SphereGeometry(300, 32, 16, 0, 2, 1, 1.2);

		this.materialA = new THREE.MeshLambertMaterial({
			color: 0xffffff,
			wireframe: false,
			side:2
		});
		
		this.materialB = new THREE.MeshLambertMaterial({
			color: 0xffffff,
			wireframe: false,
			side:2
		});
		this.materialC = new THREE.MeshLambertMaterial({
			color: 0xffffff,
			wireframe: false,
			side:2
		});
		
		this.materialD = new THREE.MeshLambertMaterial({
			color: 0xffffff,
			wireframe: false,
			side:2
		});
		this.meshFront = new THREE.Mesh(this.geometry, this.materialA);
		this.meshFront.rotation.y = 214 * Math.PI/180;
		this.meshFront.position.z = 0;
		this.meshFront.scale.set(1,1,1);
		this.scene.add(this.meshFront);

		this.meshBack = new THREE.Mesh(this.geometry, this.materialB);
		this.meshBack.rotation.y = 214 * Math.PI/180;
		this.meshBack.scale.set(1,1,1);
		this.meshBack.position.z = 300;
		this.scene.add(this.meshBack);


		this.meshRight = new THREE.Mesh(this.geometry, this.materialC);
		this.meshRight.rotation.y = 214* Math.PI/180;
		this.meshRight.position.z = 600;
		this.meshRight.scale.set(1,1,1);
		this.scene.add(this.meshRight);


		this.meshLeft = new THREE.Mesh(this.geometry, this.materialD);
		this.meshLeft.rotation.y = 214 * Math.PI/180;
		this.meshLeft.scale.set(1,1,1);
		this.meshLeft.position.z = 900;
		this.scene.add(this.meshLeft);
		
		this.calculateVisibleRegion();
	},
	
	addTextures : function(){

		var video1 = this.addVideo((Detectizr.device.type == "desktop" ? this.sections[0].urlDesktop : this.sections[0].urlMobile ),this.meshFront);
		var video2 = this.addVideo((Detectizr.device.type == "desktop" ? this.sections[1].urlDesktop : this.sections[1].urlMobile ),this.meshBack);
		var video3 = this.addVideo((Detectizr.device.type == "desktop" ? this.sections[2].urlDesktop : this.sections[2].urlMobile ),this.meshLeft);
		var video4 = this.addVideo((Detectizr.device.type == "desktop" ? this.sections[3].urlDesktop : this.sections[3].urlMobile ),this.meshRight);
	},

	setVideoOnMesh:function(data){
		this.disposeMaterialMap();
		this.video =  this.addVideo((Detectizr.device.type == "desktop" ? data.urlDesktop : data.urlMobile ));
	},

	setImageOnMesh:function(data){
		this.disposeMaterialMap();
		this.video = null;
		this.image =  this.addImage((Detectizr.device.type == "desktop" ? data.urlDesktop : data.urlMobile ));
	},
	
	disposeMaterialMap : function(){
		if(this.currentMesh.material.map) {

			this.currentMesh.material.map.dispose();
		}

		this.video = null;
	},

	addVideo : function(src,mesh){
		var video = new Video5(src,settings.videoTypeOthers);
		video.autoPlay = true;
		video.loop = true;
		video.mesh = mesh;
		video.dispatcher.addEventlistener("VIDEO_READY",this.onVideoReady.bind(this));
		video.init();
		return video;
	},
	
	addImage : function(url){
		var textureLoader = new THREE.ImageLoader();
		var myTexture = new THREE.Texture();
		textureLoader.load( url, function ( image ) {
			this.intro();
		    this.currentMesh.material.map.image = image;
		}.bind(this));
	},

	addTexture : function(video){
		var texture = new THREE.VideoTexture(video);
		texture.minFilter = THREE.LinearFilter;
		texture.magFilter = THREE.LinearFilter;
		texture.format = THREE.RGBFormat;
		texture.needsUpdate = true;
		return texture;
	},
	
	updateMaterial : function(material,texture){
		material.map = texture;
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
		//this.eventClick = this.onClick.bind(this);
		//this.container.addEventListener("click", this.eventClick, false);

		this.eventMove = this.onMouseMove.bind(this);
		this.container.addEventListener((Detectizr.device.type == "desktop" ? "mousemove" : "touchmove"), this.eventMove, false);
	},
	
	unbindEvents : function(){
		this.container.removeEventListener((Detectizr.device.type == "desktop" ? "mousemove" : "touchmove"), this.eventMove, false);
	//	this.container.removeEventListener("click", this.eventClick, false);
	},

	calculateVisibleRegion:function(){
		this.aspect = window.innerWidth / window.innerHeight;

		var vFOV = this.camera.fov * Math.PI / 180;
		var GLheight = 2 * Math.tan( vFOV / 2 ) * this.camera.position.z;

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
		
		this.meshFront.scale.x = 1 * (ratio / tm);
		this.meshFront.scale.y = 1 * (ratio / tm);
		this.meshFront.scale.z = 1 * (ratio / tm);

		this.meshBack.scale.x = 1 * (ratio / tm);
		this.meshBack.scale.y = 1 * (ratio / tm);
		this.meshBack.scale.z = 1 * (ratio / tm);
	},

	render : function(){
		if(this.ready){
			if(Detectizr.os.name === "ios"){
				this.videoTexture.video.currentTime += 1/60;
				if(this.videoTexture.video.currentTime >= 6 ){
					this.videoTexture.video.currentTime = 0;
				}
			}
			if(this.canHover) this.cameraHover();
			this.renderer.render(this.scene, this.camera);
		}
	},

	cameraHover : function (){
		this.cameraHoverCounter += 0.01;
		//this.camera.position.x = 10 * Math.sin(this.cameraHoverCounter)
		//this.camera.position.z = 60 + (10 * Math.cos(this.cameraHoverCounter))
			
	}


};

