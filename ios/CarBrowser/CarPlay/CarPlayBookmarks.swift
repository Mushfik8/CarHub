import Foundation
import CarPlay

class CarPlayBookmarks {
    
    // In reality, this would be synced from React Native
    private var bookmarks: [(title: String, url: String)] = [
        ("Google", "https://google.com"),
        ("Apple", "https://apple.com"),
        ("GitHub", "https://github.com")
    ]
    
    func getTemplate() -> CPGridTemplate {
        var buttons: [CPGridButton] = []
        
        for (index, bookmark) in bookmarks.enumerated() {
            // CarPlay requires images for grid buttons. 
            // In a real app, you'd generate these dynamically or use a generic icon
            let image = UIImage(systemName: "bookmark.fill") ?? UIImage()
            
            let button = CPGridButton(titleVariants: [bookmark.title], image: image) { btn in
                // Handle tap - in a real app, this sends an event to React Native via CarPlayBridge
                print("Tapped bookmark: \(bookmark.url)")
                NotificationCenter.default.post(name: NSNotification.Name("CarPlayBookmarkTap"), object: nil, userInfo: ["url": bookmark.url])
            }
            buttons.append(button)
        }
        
        return CPGridTemplate(title: "Bookmarks", gridButtons: buttons)
    }
}
