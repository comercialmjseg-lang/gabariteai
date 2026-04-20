using System;
using System.Threading.Tasks;
using Windows.Storage;
using Windows.Data.Pdf;
using System.Runtime.InteropServices.WindowsRuntime;
public static class PdfProbe {
  public static int GetPageCount(string path) {
    var fileTask = StorageFile.GetFileFromPathAsync(path).AsTask();
    fileTask.Wait();
    var file = fileTask.Result;
    var docTask = PdfDocument.LoadFromFileAsync(file).AsTask();
    docTask.Wait();
    return (int)docTask.Result.PageCount;
  }
}
