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
		console.log(index);
	},

	insertCopy:function(index){
		this.view.getElementsByTagName("H1")[0].innerHTML = data.hotspots[index].title;
		this.view.getElementsByTagName("P")[0].innerHTML = data.hotspots[index].copy;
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
