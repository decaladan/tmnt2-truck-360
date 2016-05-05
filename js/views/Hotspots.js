Hotspots = function(data,container, section) {
	this.data = data;
	// change between exterior and interior
	console.log("in hotspot function",section);
	this.section = section;
	if(this.section === 'exterior'){
		this.view = document.getElementById("hotspotHolder");
	} else {
		this.view = document.getElementById("interiorhotspotHolder");
	}
	// this.navView = document.getElementById("hotspotNav"); /*Should have its own class,but maybe too much */
	this.dispatcher = new Dispatcher();
};

Hotspots.prototype = {
	constructor : Hotspots,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	
	init:function(){
		this.data.hotspots.forEach(this.addHotspot.bind(this));
		console.log("in init",this.section, " view is ", this.view, " data",this.data.hotspots );
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	show : function() {
		this.view.style.opacity = 1;
		this.view.style.display = "block";
	},

	hide : function(){
		TweenMax.to(this.view,0.2,{opacity:0,onComplete:function(){
			this.view.style.display = "none";
		}.bind(this)});

		// hide the hotspot nav
		// this.navView.style.display = "none";
	},
	
	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	
	onHotspotClick:function(event){
		console.log(this.data.hotspots, event);
		this.data.hotspots[event.target.getAttribute("data-index")].index = event.target.getAttribute("data-index");
		if(this.section === 'exterior'){
			this.dispatcher.dispatch("HOTSPOT_CLICK",this.data.hotspots[ event.target.getAttribute("data-index")]);
		} else {
			this.dispatcher.dispatch("HOTSPOT_CLICK",this.data.hotspots[ event.target.getAttribute("data-index")]);
		}
	},
	
	onNavClick : function (event){
		var index = event.target.getAttribute("data-index");
		this.dispatcher.dispatch("HOTSPOT_NAV_CLICK",this.data.hotspots[index].timeStamp);
	},

	/*--------------------------------------------------*/
	
	/*---------------------------------------------------
		FUNCTIONS 
	--------------------------------------------------*/

	addHotspot:function(element, index){
		console.log("addHotspot", element, index);
		// bottom nav bar is now disabled barring conversation with PPI
		// this.addHotspotMenuButton(element, index);
		this.addHotspotButton(element, index);
	},
	
	// addHotspotMenuButton:function(element, index){
	//     var btn = document.createElement("li");
	//     btn.className = this.data.navBtnClass;
	//     btn.setAttribute('data-index', index);
	//     btn.addEventListener("click",this.onNavClick.bind(this));
	//     this.navView.appendChild(btn);
	// },

	addHotspotButton:function(element, index){
		// console.log("addHotspotButton",element,index);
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
		this.x = element.imageWidth + ((this.data.hotspots[index].position[this.frame])) * this.videoData.width;
		this.y = element.imageHeight + ((this.data.hotspots[index].position[this.frame + 1])) * this.videoData.width;
 
		this.x += this.videoData.left;
		this.y += this.videoData.top;

		this.scale = this.data.hotspots[index].scale[this.frame] / 100;

		this.transfromString = "translate("+ this.x +"px,"+ this.y +"px)";
		this.transfromString += "scale("+ this.scale +","+ this.scale +")";

		element.img.style.webkitTransform = this.transfromString;
		element.img.style.MozTransform = this.transfromString;
		element.img.style.msTransform = this.transfromString;
		element.img.style.OTransform = this.transfromString;
		element.img.style.transform = this.transfromString;
	},


};

