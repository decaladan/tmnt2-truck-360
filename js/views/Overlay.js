Overlay = function(data) {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.data = data;
  	this.view = document.getElementById("overlay");
  	this.dispatcher = new Dispatcher();
};

Overlay.prototype = {
    constructor : Overlay,
	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/

    init:function(){
        this.bindEvents();
    },

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/

	show:function(index){
		this.view.style.display = "block";
		this.insertCopy(index);
	},

	insertCopy:function(index){
		console.log(data.hotspots[0].title);
		this.view.getElementsByTagName("H1")[0].innerHTML = data.hotspots[0].title;
		this.view.getElementsByTagName("P")[0].innerHTML = data.hotspots[0].copy;
		console.log(data.hotspots[0].copy);
	},

	/*--------------------------------------------------*/

	
    /*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	onOverlayClosed:function(event){
		this.hide();
	},

	/*---------------------------------------------------
		FUNCTIONS 
	--------------------------------------------------*/

	bindEvents:function(){
    	this.view.addEventListener("click",this.onOverlayClosed.bind(this));
    },

    hide:function(){
    	this.view.style.display = "none";
    	this.dispatcher.dispatch("OVERLAY_HIDE");
	}
};
