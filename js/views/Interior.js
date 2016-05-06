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

	this.currentMesh = ""; //REFERENCE FOR UPDATING MESH IT COULD BE MESHA OR MESHB.
	this.interiorNav = document.getElementById("loc-nav-int");
	this.hotspotHolder = document.getElementById("interiorhotspotHolder");

	this.forward_btn = document.getElementById("loc-int-fwd");
	this.back_btn = document.getElementById("loc-int-bck");
	this.right_btn = document.getElementById("loc-int-rht");
	this.left_btn = document.getElementById("loc-int-lft");
	this.home_btn = document.getElementById("loc-int-hom");

};

Interior.prototype = {

	constructor : Interior,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		this.initGL();
		this.initCurvedMeshes();
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	showSection : function(sectionIndex){
		console.log(sectionIndex);
		this.view.style.display = "block";
		this.currentMesh = this.meshA;
		TweenMax.to(this.ambientLight,0.1,{intensity:0});
		switch( this.sections[sectionIndex].type ){
			case "video" : this.setVideoOnMesh(this.sections[sectionIndex]); break;
			case "image" : alert("image"); break;
		}
	},

	intro:function() {
		if(this.comingFromOutside){
			app.soundManager.play("interior_panel_on");
			TweenMax.to('#loc-nav-int',0.4, {autoAlpha: 1, display:'block'});
			TweenMax.fromTo(this.camera.position,1,{delay:0.8,z:1000,y:20},{ y:0, z:60 ,onComplete : this.onIntroCompleted.bind(this) });
		}
		//if(Detectizr.os.name != "ios") this.videoTexture.video.play();
		
		TweenMax.to(this.ambientLight,0.5,{delay:0.8,intensity:1});
	},
	
	onIntroCompleted : function(){
		if(this.comingFromOutside){
			this.bindEvents();
			this.comingFromOutside = false;

			//CODED THIS TO ADD MENU AND EXIT BUTTON BY CODE WE CAN DO THIS ON THE HTML
			// INTRO FINISHED HERE SO SHOW MENU
			this.sections.forEach(this.addHotspotMenuButton.bind(this));
			// console.log("my element am removing ",this.interiorNav);

			//todo: add hotspots rendering in here.
			this.addHotspots();
			
			////////////////////////////
		
		}
		this.canHover = true;
	},

	outro : function(){
		// hide interior nav
		// clear html : REMOVE WHEN THEY ARE ACTUAL ELEMENTS
		this.interiorNav.innerHTML = '';
		// check
		console.log("my element am removing ",this.interiorNav);
		// animate it out
		TweenMax.to(this.interiorNav,0.4, {autoAlpha: 1, opacity:0} );

		this.canHover = false;
		app.soundManager.play("interior_panel_off");
		TweenMax.to('#loc-nav-int',0.4, {autoAlpha: 0, display:'block'});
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
		console.log(event);
		console.log(event.target.getAttribute("data-index"));
		if (event.target.getAttribute("data-index") == 3){
			console.log('exiting interior');
			this.outro();
		}else{
			this.showSection( event.target.getAttribute("data-index") );
		}
	},

	onMouseMove : function(event){
		event.preventDefault();
		this.mouse.x = ( (Detectizr.device.type == "desktop" ? event.clientX : event.targetTouches[0].pageX) / window.innerWidth ) * 2 - 1;
		this.mouse.y = - ( (Detectizr.device.type == "desktop" ? event.clientY : event.targetTouches[0].pageY) / window.innerHeight ) * 2 + 1;
		var rotX = (214 * Math.PI/180) + (12 * (Math.PI/180) * this.mouse.x);
		var rotY =  (3 * (Math.PI/180) * this.mouse.y);
	
		TweenMax.to(this.meshA.rotation,2, { x: -rotY, y: rotX });
		TweenMax.to(this.meshB.rotation,2, { x: -rotY, y: rotX });
		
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

	onVideoReady : function(){
		this.currentMesh.material.map = this.addTexture(this.video.video);
		this.currentMesh.material.map.needsUpdate = true;
		this.currentMesh.material.needsUpdate = true;
		this.currentMesh.material.map.isVideo = true;
		this.currentMesh.material.map.ready = true;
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
	addHotspots:function(){
		console.log('add interior hotspots');
		// to do
		// hotspotHolder.
		console.log(settings.interiorHotspotData.hotspots);

		this.hotspots = new Hotspots(settings.interiorHotspotData, this.container, 'interior');

		this.hotspots.dispatcher.addEventlistener("HOTSPOT_CLICK",this.onHotSpotClicked);

		// interior.hotspots.videoData = interior.truck.getVideoData();
		console.log("data sent",this.hotspots.data.hotspots);
		this.hotspots.data.hotspots.forEach( function(element){
			element.img = app.preloader.getAsset(element.manifestId);
		});
		
		this.hotspots.init();
	},

	onHotSpotClicked:function(event,data){
		console.log("WHAT ARE YOU PASSING ?", event, data);
		switch(data.action){
			// case "showInterior" : app.onShowInterior(); console.log('entering interior'); break;
			case "showOverlay":
				app.truck.unBindEvents();
				app.overlay.show(data.index, 'interior');
			break;
			// case "showAnimation" :app.hotspots.hide(); app.truck.playTo(data,"showAnimation"); break;
		}
	},

	addHotspotMenuButton:function(element, index){
		// console.log("element =>", element, "index =>", index);
		switch(index){
			case 0:
				console.log(index, element, "FORWARD");
				this.forward_btn.setAttribute('data-index', index);
				this.forward_btn.addEventListener("click",this.onNavClick.bind(this));
			break;
			
			case 1:
			console.log(index, element, "BACK");
				this.back_btn.setAttribute('data-index', index);
				this.back_btn.addEventListener("click",this.onNavClick.bind(this));
			break;
			
			case 2:
			console.log(index, element, "LEFT");
				this.left_btn.setAttribute('data-index', index);
				this.left_btn.addEventListener("click",this.onNavClick.bind(this));
			break;
			
			case 3:
			console.log(index, element, "RIGHT");
				this.right_btn.setAttribute('data-index', index);
				this.right_btn.addEventListener("click",this.onNavClick.bind(this));
			break;
			
			case 4:
			console.log(index, element, "HOME");
				this.home_btn.setAttribute('data-index', index);
				this.home_btn.addEventListener("click",this.onNavClick.bind(this));
			break;
		}
		
		
		
		 
		// this.home_btn =

		// var btn = document.createElement("li");
		// btn.className = element.navBtnClass;
		// btn.setAttribute('data-index', index);
		// btn.addEventListener("click",this.onNavClick.bind(this));
		
		// this.interiorNav.appendChild(btn);

		TweenMax.to(this.interiorNav,0.4, {autoAlpha: 1, display:'block'});
    },


	initGL : function(){
		this.camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 0.1, 4000 );
		this.camera.position.z = 60;
		
		this.scene = new THREE.Scene();
		
		this.renderer = new THREE.WebGLRenderer( { antialias : false } );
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

		this.meshA = new THREE.Mesh(this.geometry, this.materialA);
		this.meshA.rotation.y = 214 * Math.PI/180;
		this.scene.add(this.meshA);

		this.meshA.scale.set(1,1,1);

		this.meshB = new THREE.Mesh(this.geometry, this.materialB);
		this.meshB.rotation.y = 214 * Math.PI/180;
		//this.scene.add(this.meshB);

		this.meshB.scale.set(1,1,1);

		this.calculateVisibleRegion();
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

	addVideo : function(src){
		var video = new Video5(src,settings.videoTypeOthers);
		if(Detectizr.os.name != "ios") {
			video.autoPlay = true;
		}
		video.loop = true;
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

		this.material = new THREE.MeshBasicMaterial({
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
		
		this.meshA.scale.x = 1 * (ratio / tm);
		this.meshA.scale.y = 1 * (ratio / tm);
		this.meshA.scale.z = 1 * (ratio / tm);

		this.meshB.scale.x = 1 * (ratio / tm);
		this.meshB.scale.y = 1 * (ratio / tm);
		this.meshB.scale.z = 1 * (ratio / tm);
	},

	render : function(){
		if(this.ready){
			if(Detectizr.os.name === "ios"){
				this.currentMesh.material.map.image.currentTime += 1/60;
				if(this.currentMesh.material.map.image.currentTime >= 6 ){
					this.currentMesh.material.map.image.currentTime = 0;
				}
			}
			if(this.canHover) this.cameraHover();
			this.renderer.render(this.scene, this.camera);
		}
	},

	cameraHover : function (){
		this.cameraHoverCounter += 0.01;
		this.camera.position.x = 10 * Math.sin(this.cameraHoverCounter);
		this.camera.position.z = 60 + (10 * Math.cos(this.cameraHoverCounter));
	}
};

