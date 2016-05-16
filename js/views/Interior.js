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

	this.mobile = {
		swipe : {
			x : 0, 
			y : 0
		},
		maxRotation  : {
			x : 18 * (Math.PI/180),
			y : 5 * (Math.PI/180)
		},
		minRotation :  {
			x : -18 * (Math.PI/180),
			y : -5 * (Math.PI/180)
		},
		currentRotation :  {
			x : 0,
			y : 0
		}

	}
	
	this.currentRot = 0;
	this.interiorNav = document.getElementById("loc-nav-int");
	this.navBtns = ["loc-int-fwd","loc-int-bck","loc-int-lft","loc-int-rht","loc-int-hom"];
	this.navBtnsIE = ["interior__fwdIE" , "interior__bckIE", "interior__lftIE", "interior__rhtIE" ,"interior__homIE"];
};

Interior.prototype = {

	constructor : Interior,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

	init:function(){
		this.initGL();
		this.initCurvedMesh();
		this.initHotspots();
		this.addHotspotMenuButtons();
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
		
		if(Detectizr.os.name === "android") this.setVideoOnMesh(this.sections[sectionIndex]); 

		TweenMax.to(this.ambientLight,1,{intensity:0});

		TweenMax.to(this.camera.position,1,{x:camAnimData.x,y:camAnimData.y,z:camAnimData.z});
		TweenMax.to(this.camera.position,0.1,{delay:1,x:0,z:60,onComplete:function(){
			if(Detectizr.os.name != "android") this.setVideoOnMesh(this.sections[sectionIndex])
			this.canHover = true;
		}.bind(this)});

	},

	intro:function() {
		if(this.comingFromOutside){
			$("#loc-int-fwd").addClass("active");
			app.soundManager.play("interior_panel_on");
			TweenMax.to(this.interiorNav,1.2, {opacity:1, autoAlpha: 1, display:'block'});
			TweenMax.fromTo(this.camera.position,1,{delay:0.8,z:1000,y:20},{ y:0, z:60 ,onComplete : this.onIntroCompleted.bind(this) });
		}
		TweenMax.to(this.hotspots.scale,0.3,{delay:0.8,x:1,y:1,z:1});
		TweenMax.to(this.ambientLight,0.5,{delay:0.8,intensity:1});
	},
	
	onIntroCompleted : function(){
		if(this.comingFromOutside){
			this.bindEvents();
			this.comingFromOutside = false;
			this.checkHitTest = true;
			this.calculateVisibleRegion();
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
		if(this.video)this.video.destroy();
		this.video = null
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
		if(this.currentMesh.material.map){
			if(this.currentMesh.material.map.ready){
				$("#loc-nav-int li").removeClass("active")
				$("#"+event.currentTarget.id).addClass("active")
				
				if (event.target.getAttribute("data-index") == 4){
					$("#loc-nav-int li").removeClass("active")
					this.outro();
				}else{
					this.showSection( Number(event.target.getAttribute("data-index")) );
				}
			}
		}
	},

	onMouseDown: function(event){
		event.preventDefault();
		this.mouseDown = true;
			this.mouse.x = ( (Detectizr.device.type == "desktop" ? event.clientX : event.targetTouches[0].pageX) / window.innerWidth ) * 2 - 1;
		this.mouse.y = - ( (Detectizr.device.type == "desktop" ? event.clientY : event.targetTouches[0].pageY) / window.innerHeight ) * 2 + 1;

		if(Detectizr.device.type != "desktop"){
				this.mobile.swipe.x = event.targetTouches[0].pageX;
				this.mobile.swipe.y = event.targetTouches[0].pageY;
			  	this.mobile.startTime = new Date().getTime();
        }
	},

	onMouseMove : function(event){
		event.preventDefault();
		this.mouse.x = ( (Detectizr.device.type == "desktop" ? event.clientX : event.targetTouches[0].pageX) / window.innerWidth ) * 2 - 1;
		this.mouse.y = - ( (Detectizr.device.type == "desktop" ? event.clientY : event.targetTouches[0].pageY) / window.innerHeight ) * 2 + 1;

		if(Detectizr.device.type == "desktop"){
			var rotXA =  ( 12 * (Math.PI/180) * this.mouse.x);
			var rotY =  ( 3 * (Math.PI/180) * this.mouse.y);
			TweenMax.to(this.curvedMeshHolder.rotation,2, { x: -rotY, y: rotXA });
		}else{
			threshold = 5; //required min distance traveled to be considered swipe
    		restraint = 100;// maximum distance allowed at the same time in perpendicular direction
    		allowedTime = 1000; 
			var distX = event.targetTouches[0].pageX - this.mobile.swipe.x;
			var distY = event.targetTouches[0].pageY - this.mobile.swipe.y;
			
			var speed = Math.min(Math.max(Math.abs(distX)/100, 0.4), 2);
			var speedY = Math.min(Math.max(Math.abs(distY)/100, 0.1), 1);
			if (Math.abs(distX) >= threshold && Math.abs(distY) <= restraint){ // 2nd condition for horizontal swipe met
                (distX < 0) ? this.mobile.currentRotation.x += speed * 0.1 : this.mobile.currentRotation.x -= speed * 0.1 // if dist traveled is negative, it indicates left swipe
                if( (this.mobile.currentRotation.x < this.mobile.maxRotation.x ) && (this.mobile.currentRotation.x > this.mobile.minRotation.x) ){
                	this.mobile.swipe.x = event.targetTouches[0].pageX;
                	TweenMax.to(this.curvedMeshHolder.rotation,0.9, {y:this.mobile.currentRotation.x});
                }
                else{
                 	if(this.mobile.currentRotation.x > this.mobile.maxRotation.x) this.mobile.currentRotation.x = this.mobile.maxRotation.x - 0.02;
                 	if(this.mobile.currentRotation.x < this.mobile.minRotation.x) this.mobile.currentRotation.x = this.mobile.minRotation.x + 0.02;
                }
            }
            else if (Math.abs(distY) >= threshold && Math.abs(distX) <= restraint){
					(distY < 0) ? this.mobile.currentRotation.y += speedY*0.1 : this.mobile.currentRotation.y -= speedY*0.1;
            	 if( (this.mobile.currentRotation.y < this.mobile.maxRotation.y ) && (this.mobile.currentRotation.y > this.mobile.minRotation.y) ){
                	
                	this.mobile.swipe.y = event.targetTouches[0].pageY;
                	TweenMax.to(this.curvedMeshHolder.rotation,0.9, { x : this.mobile.currentRotation.y});
                }
                else{
                 	if(this.mobile.currentRotation.y > this.mobile.maxRotation.y) this.mobile.currentRotation.y = this.mobile.maxRotation.y - 0.02;
                 	if(this.mobile.currentRotation.y < this.mobile.minRotation.y) this.mobile.currentRotation.y = this.mobile.minRotation.y + 0.02;
                }
            }
		}
	},

	onMouseUp : function(event){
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
		this.hospotsReset();
		this.mouseDown = false;
	},

	/*---------------------------------------------------
		FUNCTIONS
	--------------------------------------------------*/
	initGL : function(){
		this.rayCaster = new THREE.Raycaster();
		this.camera = new THREE.PerspectiveCamera( 45, window.innerWidth / window.innerHeight, 0.01, 4000 );
		this.camera.position.z = 60;
		
		this.scene = new THREE.Scene();
		
		this.renderer = new THREE.WebGLRenderer( { antialias : false } );
		this.renderer.setPixelRatio( window.devicePixelRatio );
		this.renderer.setClearColor( 0x000000, 1 );
		this.renderer.setSize( window.innerWidth, window.innerHeight );
		
		this.container.appendChild( this.renderer.domElement );
		this.view = this.renderer.domElement;
		this.view.style.display = "none";

		this.ambientLight = new THREE.AmbientLight( 0xffffff, 1);
		this.ambientLight.intensity = 0.01;
		this.scene.add( this.ambientLight );
	},
	
	initCurvedMesh : function(){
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
		this.meshA.renderOrder = 0;
		this.curvedMeshHolder.add(this.meshA);
		this.scene.add(this.curvedMeshHolder);

		this.meshA.scale.set(1,1,1);

	},
	initHotspots : function(){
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
			if(Detectizr.device.type === "mobile"){
				data.positions[0].sc += 30
			}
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


	addHotspotMenuButtons : function(){
		this.navBtns.forEach(function(item,index){
			document.getElementById(item).setAttribute('data-index', index);
			document.getElementById(item).addEventListener("click",this.onNavClick.bind(this));
			if (Detectizr.browser.name === "ie") document.getElementById(item).classList.add(this.navBtnsIE[index]);
		}.bind(this))
	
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
			this.currentMesh.material.map.ready = false;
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
		var texture = new THREE.VideoTexture(video,1280,720 );
		texture.minFilter = THREE.LinearFilter;
		texture.magFilter = THREE.LinearFilter;
		texture.format = THREE.RGBFormat;
		texture.needsUpdate = true;
		return texture;
	},
	
	updateMaterial : function(material,texture){
		material.map = texture;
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
			if((Detectizr.os.name === "ios")||(Detectizr.os.name === "android")){
				this.currentMesh.material.map.image.currentTime += 1/60;
				if(this.currentMesh.material.map.image.currentTime >= 6 ){
					this.currentMesh.material.map.image.currentTime = 0;
				}
			}
			if(this.checkHitTest) this.hitTest() //for sprite hotspots
			if(this.canHover)  this.cameraHover();//for camera hover effect
			if(this.currentMesh.material.map.ready)	this.renderer.render(this.scene, this.camera);
		}
	},
	
	hitTest : function(){
		this.rayCaster.setFromCamera( this.mouse, this.camera );	
		// calculate objects intersecting the picking ray
		
		var intersects = this.rayCaster.intersectObjects( this.hotspots.children ,true);
		if(intersects.length<1) this.hospotsReset();
		else{
			if(this.mouseDown){
				this.mouseDown = false;
				this.onHotSpotClicked(intersects[ 0 ].object.parent.data);
				if(Detectizr.device.type != "desktop" ) this.hotspotSet(intersects[ 0 ].object.parent,(90 * (Math.PI/180)),-0.5,1.1);
			} 
			if(Detectizr.device.type === "desktop" ) this.hotspotSet(intersects[ 0 ].object.parent,(90 * (Math.PI/180)),-0.5,1.1);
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

