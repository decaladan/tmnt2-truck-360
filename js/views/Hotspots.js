Hotspots = function(data,container) {
    this.data = data;
    this.vidFps = 24;
    this.container = container;
    this.view;
    this.videoData = {
        ratio : 0,
        top : 0,
        left : 0
    };
};

Hotspots.prototype = {
    constructor : Hotspots,

    /*---------------------------------------------------
        INITIALIZER
    --------------------------------------------------*/
    init:function(){
        this.addView();
        this.data.hotspots.forEach(this.addHotspot.bind(this));
    }, 
    /*---------------------------------------------------
        GETTERS
    --------------------------------------------------*/
     
    /*---------------------------------------------------
        EVENT HANDLERS
    --------------------------------------------------*/
    onHotspotClick:function(event){
        var index = event.target.getAttribute("data-index");
        console.log(this.data.hotspots[index].action);
    },

    /*--------------------------------------------------*/
    addView : function(){
        this.view = document.createElement("div");
        this.view.id = this.data.id;
        this.view.className = this.data.class;
        this.container.appendChild(this.view);
    },

    addHotspot:function(element, index){
        element.img.id = element.img.title = "hotspot"+index;
        element.img.className = element.class;
        element.img.setAttribute('data-index', index);
        this.view.appendChild(element.img);
        element.img.addEventListener("click",this.onHotspotClick.bind(this))
    },
    
    hide:function(){

    },
    
    render:function(time){
        this.frame =  Math.floor(time*this.vidFps)*3;
        this.data.hotspots.forEach(this.moveHotSpot.bind(this));
    },

    moveHotSpot:function (element,index){
        this.x = this.videoData.left + (this.data.hotspots[index].position[this.frame] * this.videoData.ratio);
        this.y = this.videoData.top + (this.data.hotspots[index].position[this.frame+1] * this.videoData.ratio);
        this.scale = this.data.hotspots[index].scale[this.frame]/100;
        this.transfromString = "translate("+this.x+"px,"+this.y+"px)";
        this.transfromString += " scale("+this.scale+","+this.scale+")";
        element.img.style.webkitTransform = this.transfromString;
        element.img.style.MozTransform = this.transfromString;
        element.img.style.msTransform = this.transfromString;
        element.img.style.OTransform = this.transfromString;
        element.img.style.transform = this.transfromString;
    },


};

