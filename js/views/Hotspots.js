Hotspots = function(data,container, section) {
	this.data = data;

	this.section = section;
	this.view = document.getElementById("hotspotHolder");
	this.dispatcher = new Dispatcher();
};

Hotspots.prototype = {
	constructor : Hotspots,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	
	init:function(){
		this.view.style.display = "none";
		this.data.hotspots.forEach(this.addHotspotButton.bind(this));
		console.log("in init",this.section, " view is ", this.view, " data",this.data.hotspots );
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	show : function() {
		this.view.style.display = "block";
		TweenMax.set(this.view,{opacity:0});
		TweenMax.to(this.view,1,{opacity:1});
	},

	hide : function(){
		TweenMax.to(this.view,0.2,{opacity:0,onComplete:function(){
			this.view.style.display = "none";
		}.bind(this)});
	},
	
	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	
	onHotspotClick:function(event){
		console.log(this.data.hotspots, event);
		this.data.hotspots[event.target.getAttribute("data-index")].index = event.target.getAttribute("data-index");
		this.data.hotspots[ event.target.getAttribute("data-index")].section = "exterior"
		this.dispatcher.dispatch("HOTSPOT_CLICK",this.data.hotspots[ event.target.getAttribute("data-index")]);
	
	},
	
	onNavClick : function (event){
		var index = event.target.getAttribute("data-index");
		this.dispatcher.dispatch("HOTSPOT_NAV_CLICK",this.data.hotspots[index].timeStamp);
	},

	/*--------------------------------------------------*/
	
	/*---------------------------------------------------
		FUNCTIONS 
	--------------------------------------------------*/
	addHotspotButton:function(element, index){
		element.img.id = element.img.title = "hotspot" + index;
		element.img.className = element.class;
		element.img.setAttribute('data-index', index);
		
		element.imageWidth = -element.img.offsetWidth / 2;
		
		element.imageHeight = -element.img.offsetHeight / 2;
		
		this.view.appendChild(element.img);

		element.img.addEventListener("click",this.onHotspotClick.bind(this));
	},

	render:function(time){
		this.frame = Math.floor(time * this.videoData.fps) * 3;
		this.data.hotspots.forEach(this.moveHotSpot.bind(this));
	},

	moveHotSpot:function (element,index){
		if(!app.truck.updating)return
		this.x = -element.imageWidth*4 + ((this.data.hotspots[index].position[this.frame])) * this.videoData.width;
		this.y = -element.imageHeight*4 + ((this.data.hotspots[index].position[this.frame + 1])) * this.videoData.width;

		this.x += this.videoData.left;
		this.y += this.videoData.top;

		this.scale = this.data.hotspots[index].scale[this.frame] / 100;
		TweenMax.set(element.img,{x:this.x,y:this.y,scale:this.scale,overwrite:true});
	}


};

