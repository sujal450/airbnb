const Listing=require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');//required the geocoding services
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });//Started the geocoding services by passing the acces token. geocodingClient is a object which will do some work for us.




module.exports.index=async (req,res)=>{
    let {search}=req.query;

    let allListings;

    if(search){
        allListings=await Listing.find({
            $or:[
                {title:{$regex:search,$options:"i"}},
                {location:{$regex:search,$options:"i"}},
                {country:{$regex:search,$options:"i"}}
            ]
        });
    }
    else{
        allListings=await Listing.find({});
    }

    res.render("listings/index.ejs",{allListings});
};

module.exports.renderNewForm=(req,res)=>{
     res.render("listings/new.ejs");
};

module.exports.createListing=async (req,res,next)=>{
    let response= await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1
})
  .send();
    
    let url=req.file.path;
    let filename=req.file.finename;
        //let {title,description,image,price,country,location}=req.body;
    let newListing=new Listing(req.body.listing);//js object data is comming in key value pairs
    newListing.owner=req.user._id;
    newListing.image={url,filename};
    
    newListing.geometry=response.body.features[0].geometry;//to save the coordinates that came from the mapbox.

    let savedListing=await newListing.save();
    //console.log(savedListing);

    req.flash("success","New Listing Created!");
    res.redirect("/listings");
    };

module.exports.editListing=async (req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        res.redirect("/listings");
    }
    let originalImageUrl=listing.image.url;
    originalImageUrl=originalImageUrl.replace("/upload","/upload/w_250");
    res.render("listings/edit.ejs",{listing,originalImageUrl});
    };

module.exports.updateListing=async(req,res)=>{
    let {id}=req.params;
    let listing=await Listing.findByIdAndUpdate(id,{...req.body.listing});//deconstructing the js object
    if(typeof req.file!="undefined")
    {
    let url=req.file.path;
    let filename=req.file.finename;
    listing.image={url,filename};
    await listing.save();
    }
    req.flash("success","Listing Edited Successfully!");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing=async (req,res)=>{
    let {id}=req.params;
    let deletedListing=await Listing.findByIdAndDelete(id);
    //console.log(deletedListing);
    req.flash("success","Listing Deleted Successfully!"); 
    res.redirect("/listings");
};
module.exports.showListing=async(req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id).populate({path:"reviews",
        populate:{
            path:"author",
        },
    })
    .populate("owner");
    // if(!listing){
    //     req.flash("error","Listing you requested for does not exist");
    //     res.redirect("/listings");
    // }
    //console.log(listing);
    res.render("listings/show.ejs",{listing});
};