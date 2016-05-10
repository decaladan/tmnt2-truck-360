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
	this.checkHitTest = false;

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
		this.addHotspots1();
		this.dispatcher.dispatch("SHOW_TRUCK")
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	showSection : function(sectionIndex){
		this.view.style.display = "block";
		this.hotspots.scale.set(0,0,0);
		this.updateHotspotsPosition(sectionIndex)
		
		this.currentMesh = this.meshA;
		this.canHover = false;
		var camAnimData = this.sections[sectionIndex].camPosition
	
		TweenMax.to(this.ambientLight,1,{intensity:0});

		TweenMax.to(this.camera.position,1,{x:camAnimData.x,y:camAnimData.y,z:camAnimData.z});
		TweenMax.to(this.camera.position,0.1,{delay:1,x:0,z:60,onComplete:function(){
			this.setVideoOnMesh(this.sections[sectionIndex]); 
			
			this.canHover = true;
		}.bind(this)});

	},

	intro:function() {
		if(this.comingFromOutside){
			app.soundManager.play("interior_panel_on");
			
			TweenMax.to(this.interiorNav,1.2, {opacity:1, autoAlpha: 1, display:'block'});

			TweenMax.fromTo(this.camera.position,1,{delay:0.8,z:1000,y:20},{ y:0, z:60 ,onComplete : this.onIntroCompleted.bind(this) });
		}
		//if(Detectizr.os.name != "ios") this.videoTexture.video.play();
		
		TweenMax.to(this.hotspots.scale,0.3,{delay:0.8,x:1,y:1,z:1});
		TweenMax.to(this.ambientLight,0.5,{delay:0.8,intensity:1});
	},
	
	onIntroCompleted : function(){
		if(this.comingFromOutside){
			this.bindEvents();
			this.comingFromOutside = false;
			this.checkHitTest = true;
			this.calculateVisibleRegion();
		
			// adding sections indexes to HTML elements
			this.sections.forEach(this.addHotspotMenuButton.bind(this));

			// add interior hotspots
			//this.addHotspots();
		
		}
		this.canHover = true;
	},

	outro : function(){
		TweenMax.to(this.hotspots.scale,0.1,{x:0,y:0,z:0});
		// animate it out
		TweenMax.to(this.interiorNav,0.4, {autoAlpha: 0, opacity:0,display:'none'} );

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
		console.log(event);
		console.log(event.target.getAttribute("data-index"));
		if (event.target.getAttribute("data-index") == 4){
			console.log('exiting interior');
			this.outro();
		}else{
			this.showSection( event.target.getAttribute("data-index") );
		}
	},

	onMouseDown: function(event){
		event.preventDefault();
		this.mouseDown = true;
	},

	onMouseMove : function(event){
		event.preventDefault();
		this.mouse.x = ( (Detectizr.device.type == "desktop" ? event.clientX : event.targetTouches[0].pageX) / window.innerWidth ) * 2 - 1;
		this.mouse.y = - ( (Detectizr.device.type == "desktop" ? event.clientY : event.targetTouches[0].pageY) / window.innerHeight ) * 2 + 1;
		var rotX = (214 * Math.PI/180) + (12 * (Math.PI/180) * this.mouse.x);
		var rotXA =  (12 * (Math.PI/180) * this.mouse.x);
		var rotY =  (3 * (Math.PI/180) * this.mouse.y);
	
		TweenMax.to(this.curvedMeshHolder.rotation,2, { x: -rotY, y: rotXA });
		//TweenMax.to(this.hotspots.rotation,2, { x: -rotY, y: rotXA });
		///TweenMax.to(this.meshB.rotation,2, { x: -rotY, y: rotX });
		
	},

	onMouseUp : function(event){

		console.log("iuu")
		event.preventDefault()
		this.mouseDown = false;
	},

	
	resize : function(){
		if(this.ready){
			
			this.renderer.setSize( window.innerWidth, window.innerHeight );
			this.camera.aspect = window.innerWidth / window.innerHeight;
			this.calculateVisibleRegion();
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

	onHotSpotClicked : function(data){
		this.unbindEvents();
		this.mouseDown = false;
		this.interiorNav.style.display = "none";
		this.dispatcher.dispatch("HOTSPOT_CLICKED",data);
	},
	
	onOverlayClosed : function(){
		this.bindEvents();
		this.interiorNav.style.display = "block";
	},

	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	addHotspots:function(){
		console.log('add interior hotspots');

		// pass in interior hotspots and define it as interior so hotspots class inserts new data
		this.hotspots = new Hotspots(settings.interiorHotspotData, this.container, 'interior');

		// all hotspots are added but since no positioning data in settings.js they are overlayed on each other
		this.hotspots.dispatcher.addEventlistener("HOTSPOT_CLICK",this.onHotSpotClicked);

		// interior.hotspots.videoData = interior.truck.getVideoData();
		
		this.hotspots.data.hotspots.forEach( function(element){
			element.img = app.preloader.getAsset(element.manifestId);
		});
		
		this.hotspots.init();
	},

	addHotspots1 : function(){
		this.hotspots = new THREE.Group();
		this.hotspots.scale.set(0,0,0)
		var imgBK = app.preloader.getAsset("interiorhotspotBK");
		var imgFR = app.preloader.getAsset("interiorhotspotFR");

		settings.interiorHotspotData.hotspots.forEach(function(data,index){
			this.spriteGroup = new THREE.Group();

			var materialFR = this.createSpriteMaterial(imgFR,0.5,1);
			var materialBK = this.createSpriteMaterial(imgBK,1,1);
		
			this.spriteFR = new THREE.Sprite( materialFR );
			this.spriteFR
			this.spriteBK = new THREE.Sprite( materialBK );
			this.spriteBK.scale.set(data.positions[0].sc,data.positions[0].sc,data.positions[0].sc)
			this.spriteFR.scale.set(data.positions[0].sc,data.positions[0].sc,data.positions[0].sc)
			this.spriteGroup.add(this.spriteBK );
			this.spriteGroup.add(this.spriteFR );


			this.spriteGroup.data = data;
			this.spriteGroup.data.index = index;

			this.spriteGroup.position.x = data.positions[0].x;
			this.spriteGroup.position.y =  data.positions[0].y;
			this.spriteGroup.position.z =  data.positions[0].z;
			this.spriteGroup.currentScale = data.positions[0].sc;
			
			this.hotspots.add(this.spriteGroup);
		}.bind(this));
		
		this.hotspots.position.z = 0
	    this.curvedMeshHolder.add(this.hotspots);

	},
	
	updateHotspotsPosition : function(index){
		for(var i =0; i < this.hotspots.children.length;i++){
			var pos = this.hotspots.children[i].data.positions[index];
			this.hotspots.children[i].position.set(pos.x,pos.y,pos.z);
			this.hotspots.children[i].visible = this.hotspots.children[i].data.positions[index].visible;
		}
	},

	createSpriteMaterial : function(img,rx,ry) {
		var texture = new THREE.Texture(img)
		texture.needsUpdate = true;
		texture.wrapS = THREE.RepeatWrapping;
		texture.wrapT = THREE.RepeatWrapping;
		texture.repeat.set( rx,ry );

		var material = new THREE.SpriteMaterial( {map:texture, color: 0xffffff } );
		material.needsUpdate = true;
		material.depthWrite = false;
		return material;
	},

	createMaterial : function(){

	},
	
	addHotspotMenuButton:function(element, index){
		// needs to be tidied up?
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

		// TweenMax.to(this.interiorNav,0.4, {autoAlpha: 1, display:'block'});
    },


	initGL : function(){
		this.rayCaster = new THREE.Raycaster();
		this.camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 0.01, 4000 );
		this.camera.position.z = 60;
		
		this.scene = new THREE.Scene();
		
		this.renderer = new THREE.WebGLRenderer( { antialias : false } );
		this.renderer.setPixelRatio( window.devicePixelRatio );
		this.renderer.setSize( window.innerWidth, window.innerHeight );
		
		this.container.appendChild( this.renderer.domElement );
		this.view = this.renderer.domElement;
		this.view.style.display = "none";

		this.ambientLight = new THREE.AmbientLight( 0xffffff, 1);
		this.ambientLight.intensity = 0.01;
		this.scene.add( this.ambientLight );
	},
	
	initCurvedMeshes : function(){
		this.curvedMeshHolder = new THREE.Group();
		// CREATE TO MESH THAT SHARE GEOMETRY TO SWAP SECTIONS ------
		this.geometry = new THREE.SphereGeometry(300, 32, 16, 0, 2, 1, 1.2);

		this.materialA = new THREE.MeshLambertMaterial({
			color: 0xffffff,
			wireframe: false,
			side:2,
			depthTest : false,
		});
		

		this.meshA = new THREE.Mesh(this.geometry, this.materialA);
		this.meshA.rotation.y = 214 * Math.PI/180;
		this.meshA.renderDepth = 0
		this.curvedMeshHolder.add(this.meshA);
		this.scene.add(this.curvedMeshHolder);

		this.meshA.scale.set(1,1,1);

	},
	
	initHotspots : function(){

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
		if(this.video){
			this.video.destroy();
			this.video = null;
		}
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
			side:2,
			depthTest : false
		});

		this.texture = new THREE.VideoTexture( this.videoTexture.video );
		this.texture.minFilter = THREE.LinearFilter;
		this.texture.magFilter = THREE.LinearFilter;
		this.texture.format = THREE.RGBFormat;
		this.texture.needsUpdate = true;

		this.material.map = this.texture;
		this.material.map.needsUpdate = true;
		this.material.needsUpdate = true;
		this.material.wireframe = true

		this.mesh = new THREE.Mesh(this.geometry, this.material);

		this.mesh.rotation.y = 214 * Math.PI/180;
		this.scene.add(this.mesh);

		this.mesh.scale.set(1,1,1);

		this.calculateVisibleRegion();
	},

	bindEvents:function(){
		this.eventMouseDown = this.onMouseDown.bind(this);
		this.container.addEventListener((Detectizr.device.type == "desktop" ? "mousedown" : "touchstart"), this.eventMouseDown, false);

		this.eventMove = this.onMouseMove.bind(this);
		this.container.addEventListener((Detectizr.device.type == "desktop" ? "mousemove" : "touchmove"), this.eventMove, false);

		this.eventMouseUp = this.onMouseUp.bind(this);
		this.container.addEventListener((Detectizr.device.type == "desktop" ? "mouseup" : "touchend"), this.eventMouseUp, false);


	},
	
	unbindEvents : function(){
		this.container.removeEventListener((Detectizr.device.type == "desktop" ? "mousemove" : "touchmove"), this.eventMove, false);
		this.container.removeEventListener((Detectizr.device.type == "desktop" ? "mousedown" : "touchstart"), this.eventMouseDown, false);
		this.container.removeEventListener((Detectizr.device.type == "desktop" ? "mouseup" : "touchend"), this.eventMouseUp, false);
	},

	calculateVisibleRegion:function(){
		this.aspect = window.innerWidth / window.innerHeight;

		var vFOV = this.camera.fov * Math.PI / 180;
		//console.log("vFov"+vFOV)
		
		var GLheight = 2 * Math.tan( vFOV / 2 ) * this.camera.position.z;
		//console.log("GLheight"+GLheight)
		
		var hFOV = 2 * Math.atan( Math.tan( vFOV / 2 ) * this.aspect );
		//console.log("hFov"+hFOV)

		var GLwidth  = 2 * Math.tan( ( hFOV / 2 ) ) * this.camera.position.z;
		//console.log("GLwidth"+GLwidth)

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
	},

	render : function(){
		if(this.ready){
			if(Detectizr.os.name === "ios"){
				this.currentMesh.material.map.image.currentTime += 1/60;
				if(this.currentMesh.material.map.image.currentTime >= 6 ){
					this.currentMesh.material.map.image.currentTime = 0;
				}
			}
			if(this.checkHitTest) this.hitTest() //for sprite hotspots
			if(this.canHover)  this.cameraHover();//for camera hover effect
			this.renderer.render(this.scene, this.camera);
		}
	},
	
	hitTest : function(){
		this.rayCaster.setFromCamera( this.mouse, this.camera );	
		// calculate objects intersecting the picking ray
		
		var intersects = this.rayCaster.intersectObjects( this.hotspots.children ,true);
		if(intersects.length<1) this.hospotsReset();
		else{
			if(this.mouseDown) this.onHotSpotClicked(intersects[ 0 ].object.parent.data);
			this.hotspotSet(intersects[ 0 ].object.parent,(90 * (Math.PI/180)),-0.5,1.1)
		}
		
	},
	
	hospotsReset : function() {
		this.hotspots.children.forEach(function(item){
			this.hotspotSet(item,0,0,1)
		}.bind(this))
	},
	
	hotspotSet:function(hotspot,rotation,offset,scale){
		TweenMax.to(hotspot.children[0].material,0.2, { rotation:rotation,overwrite:true});
		TweenMax.to(hotspot.scale,0.1, { x:scale,y:scale,z:scale,overwrite:true});
		hotspot.children[1].material.map.offset.x = offset;
	},

	cameraHover : function (){
		this.cameraHoverCounter += 0.01;
		this.camera.position.x = 10 * Math.sin(this.cameraHoverCounter);
		this.camera.position.z = 60 + (10 * Math.cos(this.cameraHoverCounter));
	}
};

